# comparison_engine.py
"""
Reads two financial statement files (Excel or CSV), finds the line items and years,
computes financial ratios for both companies and scores them against each other.

Supported layouts (any sheet, any number of sheets, title rows above the header are fine):
  * Wide - line items down the first text column, years across a header row
           (2024, FY2024, FY 24, 2023-24, Mar-24, March 2024 ...).
  * Long - a "Year" column, one column per line item.
"""
import csv
import io
import math
import re
import zipfile
from dataclasses import dataclass, field
from datetime import date, datetime

from openpyxl import load_workbook
from openpyxl.utils.exceptions import InvalidFileException

SUPPORTED_EXTENSIONS = ('.xlsx', '.xlsm', '.xltx', '.xltm', '.csv')
MAX_FILE_BYTES = 10 * 1024 * 1024
HEADER_SCAN_ROWS = 30


class ComparisonError(Exception):
    """A problem with the uploaded data that the user can fix. The message is shown in the UI."""

    def __init__(self, message, status_code=400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


# ============ LINE ITEMS ============
# Aliases are matched against normalised row labels; earlier aliases win when a file has several.
LINE_ITEMS = {
    'revenue': ['revenue from operations', 'revenue', 'revenues', 'total revenue', 'net revenue', 'net sales', 'sales',
                'turnover', 'operating revenue', 'total operating revenue', 'income from operations', 'total income'],
    'ebitda': ['ebitda', 'operating ebitda', 'pbdit', 'operating profit before depreciation',
               'earnings before interest tax depreciation and amortisation',
               'earnings before interest tax depreciation and amortization'],
    'ebit': ['ebit', 'operating profit', 'operating income', 'pbit', 'earnings before interest and tax',
             'earnings before interest and taxes'],
    'depreciation': ['depreciation and amortisation', 'depreciation and amortization', 'depreciation and amortisation expense',
                     'depreciation and amortization expense', 'depreciation', 'd and a'],
    'net_income': ['net income', 'net profit', 'profit after tax', 'pat', 'net profit after tax', 'profit for the year',
                   'profit for the period', 'net earnings'],
    'total_equity': ['total equity', 'shareholders equity', 'total shareholders equity', 'shareholders funds',
                     'total shareholders funds', 'stockholders equity', 'equity attributable to owners', 'net worth', 'equity'],
    'current_assets': ['total current assets', 'current assets'],
    'current_liabilities': ['total current liabilities', 'current liabilities'],
    'total_debt': ['total debt', 'total borrowings', 'gross debt', 'borrowings', 'debt'],
    'long_term_debt': ['long term borrowings', 'long term debt', 'non current borrowings'],
    'short_term_debt': ['short term borrowings', 'short term debt', 'current borrowings'],
    'total_assets': ['total assets'],
}

LINE_ITEM_LABELS = {
    'revenue': 'Revenue', 'ebitda': 'EBITDA', 'ebit': 'EBIT', 'depreciation': 'Depreciation & Amortisation',
    'net_income': 'Net Income', 'total_equity': 'Total Equity', 'current_assets': 'Current Assets',
    'current_liabilities': 'Current Liabilities', 'total_debt': 'Total Debt', 'long_term_debt': 'Long-term Borrowings',
    'short_term_debt': 'Short-term Borrowings', 'total_assets': 'Total Assets',
}


def _norm_label(text):
    s = str(text).lower()
    s = re.sub(r'\(.*?\)', ' ', s)                          # "(Rs crore)", "(in lakhs)"
    s = s.replace('&', ' and ').replace("'", '').replace('’', '')
    s = re.sub(r'^\s*(?:[0-9]+|[ivx]+|[a-z])[.)]\s+', '', s)  # "1. ", "a) ", "iv. "
    s = re.sub(r'[^a-z0-9]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


_ALIASES = {}
for _field, _names in LINE_ITEMS.items():
    for _rank, _name in enumerate(_names):
        _ALIASES.setdefault(_norm_label(_name), (_field, _rank))


def match_line_item(label):
    """Returns (field, rank) for a recognised row label, else None."""
    if label is None:
        return None
    return _ALIASES.get(_norm_label(label))


# ============ CELL PARSING ============
_MONTHS = r'(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*'
# "As at 31 March 2024", "For the year ended 31.03.2024" - the usual column headings of Indian statements.
_DATE_PREFIX = (r'^(?:as\s+(?:at|on|of)|(?:for\s+the\s+)?(?:(?:financial|fiscal)\s+)?'
                r'(?:year|period|quarter|half\s+year|(?:three|six|nine|twelve)\s+months)\s+end(?:ed|ing))\s+')
# Full dates written as text; group 1 is the year.
_TEXT_DATES = (
    r'\d{1,2}[-/.]\d{1,2}[-/.]((?:19|20)\d{2}|\d{2})',                                       # 31-03-2024, 31/03/24
    r'((?:19|20)\d{2})[-/.]\d{1,2}[-/.]\d{1,2}',                                              # 2024-03-31
    r'\d{1,2}(?:st|nd|rd|th)?[\s\-.]*' + _MONTHS + r'[\s\-\'’,.]*((?:19|20)\d{2}|\d{2})',  # 31 March 2024, 31-Mar-24
    _MONTHS + r'[\s\-.]+\d{1,2}(?:st|nd|rd|th)?,?\s*((?:19|20)\d{2})',                       # March 31, 2024
)


def parse_year(value):
    """Turns a header cell into a fiscal year (int), or None. '2023-24' means the year ending in 2024."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (datetime, date)):
        return value.year
    if isinstance(value, (int, float)):
        if isinstance(value, float) and (math.isnan(value) or not value.is_integer()):
            return None
        return int(value) if 1950 <= value <= 2100 else None

    s = str(value).strip().lower()
    s = re.sub(r'\(.*?\)', ' ', s).strip()   # "Mar 2024 (Audited)", "2024 (Rs Cr)"
    s = re.sub(_DATE_PREFIX, '', s)
    if not s:
        return None
    m = re.search(r'(?<!\d)((?:19|20)\d{2})\s*[-/–]\s*(\d{4}|\d{2})(?!\d)', s)
    if m:
        start, end = int(m.group(1)), m.group(2)
        end_year = int(end) if len(end) == 4 else (start // 100) * 100 + int(end)
        if end_year < start:
            end_year += 100
        if end_year - start == 1:
            return end_year
    m = re.fullmatch(r'(?:fy|cy|year|yr|fiscal year|financial year)?\s*[\'’]?\s*((?:19|20)\d{2})\s*(?:a|e|f|p|actual|estimate|forecast)?', s)
    if m:
        return int(m.group(1))
    m = re.fullmatch(r'(?:fy|cy)\s*[\'’]?\s*(\d{2})', s)
    if m:
        return 2000 + int(m.group(1))
    for pattern in (_MONTHS + r'[\s\-\'’,.]*((?:19|20)\d{2}|\d{2})',) + _TEXT_DATES:
        m = re.fullmatch(pattern, s)
        if m:
            y = m.group(1)
            return int(y) if len(y) == 4 else 2000 + int(y)
    return None


def parse_number(value):
    """Turns a data cell into a float, or None. Handles '1,23,456', '(250)', currency symbols and blanks."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value) if math.isfinite(value) else None
    s = str(value).strip()
    if s.lower() in ('', '-', '--', '—', '–', 'na', 'n/a', 'nil', 'nm', 'none'):
        return None
    if '%' in s:
        return None
    negative = s.startswith('(') and s.endswith(')')
    s = re.sub(r'(?i)(crores?|lakhs?|rs\.?|inr|usd|₹|\$|cr\.?|mn|bn)', '', s.strip('()'))
    s = s.replace(',', '').replace(' ', '')
    if s.startswith('-') and negative:
        negative = False
    try:
        number = float(s)
    except ValueError:
        return None
    if not math.isfinite(number):
        return None
    return -number if negative else number


# ============ FILE READING ============
def _extension(filename):
    name = (filename or '').lower()
    dot = name.rfind('.')
    return name[dot:] if dot != -1 else ''


def read_sheets(label, filename, content):
    """Returns a list of sheets, each a list of rows (lists of cell values)."""
    ext = _extension(filename)
    if ext not in SUPPORTED_EXTENSIONS:
        raise ComparisonError(
            f'{label} file "{filename}" is not supported. Upload an Excel workbook or CSV ({", ".join(SUPPORTED_EXTENSIONS)}).')
    if not content:
        raise ComparisonError(f'{label} file "{filename}" is empty.')
    if len(content) > MAX_FILE_BYTES:
        raise ComparisonError(f'{label} file "{filename}" is larger than {MAX_FILE_BYTES // (1024 * 1024)} MB.', 413)

    if ext == '.csv':
        try:
            text = content.decode('utf-8-sig')
        except UnicodeDecodeError:
            text = content.decode('latin-1')
        try:
            dialect = csv.Sniffer().sniff(text[:4096], delimiters=',;\t|')
        except csv.Error:
            dialect = csv.excel
        rows = [row for row in csv.reader(io.StringIO(text), dialect)]
        return [rows]

    try:
        workbook = load_workbook(io.BytesIO(content), read_only=True, data_only=True)
    except (zipfile.BadZipFile, InvalidFileException, KeyError, OSError, ValueError) as exc:
        raise ComparisonError(
            f'{label} file "{filename}" could not be read as an Excel workbook. '
            'It may be corrupted, password-protected, or saved in another format.') from exc
    try:
        sheets = []
        for sheet in workbook.worksheets:
            # Read-only mode trusts the <dimension> stored in the file, which some exporters write wrongly
            # (often just "A1"); without this, every row and column outside it is silently dropped.
            sheet.reset_dimensions()
            sheets.append([list(row) for row in sheet.iter_rows(values_only=True)])
        return sheets
    finally:
        workbook.close()


# ============ TABLE PARSING ============
@dataclass
class CompanyFinancials:
    name: str
    file_name: str
    years: dict = field(default_factory=dict)      # year -> {field: value}
    labels: dict = field(default_factory=dict)     # field -> original row label
    _ranks: dict = field(default_factory=dict)     # (year, field) -> alias rank of the stored value
    _label_ranks: dict = field(default_factory=dict)

    def put(self, year, item, rank, value, original_label):
        key = (year, item)
        if value is None or (key in self._ranks and self._ranks[key] <= rank):
            return
        self._ranks[key] = rank
        self.years.setdefault(year, {})[item] = value
        if item not in self._label_ranks or rank < self._label_ranks[item]:
            self._label_ranks[item] = rank
            self.labels[item] = str(original_label).strip()


def _is_year_header_row(row):
    """A header row has at least one year cell and no plain numbers that are not years."""
    years = {}
    for idx, cell in enumerate(row):
        if cell is None or (isinstance(cell, str) and not cell.strip()):
            continue
        year = parse_year(cell)
        if year is not None:
            years.setdefault(idx, year)
        elif parse_number(cell) is not None:
            return None
    return years or None


def _parse_long(rows, header_idx, year_col, company):
    header = rows[header_idx]
    item_cols = {}
    for idx, cell in enumerate(header):
        hit = match_line_item(cell) if idx != year_col else None
        if hit:
            item_cols[idx] = (hit, cell)
    for row in rows[header_idx + 1:]:
        if year_col >= len(row):
            continue
        year = parse_year(row[year_col])
        if year is None:
            continue
        for idx, ((item, rank), original) in item_cols.items():
            if idx < len(row):
                company.put(year, item, rank, parse_number(row[idx]), original)


def _parse_wide(rows, header_idx, year_cols, company):
    first_year_col = min(year_cols)
    body = rows[header_idx + 1:]
    candidates = range(first_year_col)
    if not candidates:
        return
    # The label column is the one (left of the years) holding the most recognised line items.
    def score(col):
        return sum(1 for r in body if col < len(r) and match_line_item(r[col]))
    label_col = max(candidates, key=score)
    for row in body:
        if label_col >= len(row):
            continue
        hit = match_line_item(row[label_col])
        if not hit:
            continue
        item, rank = hit
        for col, year in year_cols.items():
            if col < len(row):
                company.put(year, item, rank, parse_number(row[col]), row[label_col])


def parse_sheet(rows, company):
    rows = [list(r) for r in rows if r is not None]
    for header_idx, row in enumerate(rows[:HEADER_SCAN_ROWS]):
        normalised = [_norm_label(c) if c is not None else '' for c in row]
        year_col = next((i for i, n in enumerate(normalised) if n in ('year', 'fy', 'financial year', 'fiscal year', 'period')), None)
        if year_col is not None and any(match_line_item(c) for c in row):
            _parse_long(rows, header_idx, year_col, company)
            return
        year_cols = _is_year_header_row(row)
        if year_cols and min(year_cols) > 0:
            _parse_wide(rows, header_idx, year_cols, company)
            return


def load_company(label, filename, content, name=None):
    sheets = read_sheets(label, filename, content)
    if not any(any(c not in (None, '') for c in r) for sheet in sheets for r in sheet):
        raise ComparisonError(f'{label} file "{filename}" contains no data.')

    base_name = filename.replace('\\', '/').rsplit('/', 1)[-1]
    display_name = (name or '').strip()[:80] or re.sub(r'[_\s]+', ' ', base_name.rsplit('.', 1)[0]).strip() or label
    company = CompanyFinancials(name=display_name, file_name=filename)
    for rows in sheets:
        parse_sheet(rows, company)

    if not company.years:
        raise ComparisonError(
            f'{label} file "{filename}": could not find any recognised financial line items with year columns. '
            'Expected a header row with years (e.g. 2023, FY2024, 2023-24) and rows such as Revenue, EBITDA, '
            'Net Income, Total Equity, Current Assets, Current Liabilities and Total Debt.')
    _derive_missing_items(company)
    return company


def _derive_missing_items(company):
    for values in company.years.values():
        if 'ebitda' not in values and 'ebit' in values and 'depreciation' in values:
            values['ebitda'] = values['ebit'] + values['depreciation']
            company.labels.setdefault('ebitda', 'EBIT + Depreciation & Amortisation')
        if 'total_debt' not in values and ('long_term_debt' in values or 'short_term_debt' in values):
            values['total_debt'] = values.get('long_term_debt', 0.0) + values.get('short_term_debt', 0.0)
            company.labels.setdefault('total_debt', 'Long-term + Short-term Borrowings')


# ============ RATIOS ============
# key, label, numerator, denominator, higher_is_better
METRICS = [
    ('current_ratio', 'Current Ratio', 'current_assets', 'current_liabilities', True),
    ('roe', 'Return on Equity', 'net_income', 'total_equity', True),
    ('roa', 'Return on Assets', 'net_income', 'total_assets', True),
    ('net_margin', 'Net Profit Margin', 'net_income', 'revenue', True),
    ('ebitda_margin', 'EBITDA Margin', 'ebitda', 'revenue', True),
    ('debt_ebitda', 'Debt / EBITDA', 'total_debt', 'ebitda', False),
]
METRIC_LABELS = {m[0]: m[1] for m in METRICS}
LOWER_IS_BETTER = {m[0] for m in METRICS if not m[4]}


def compute_ratios(values):
    """Returns ({metric: value or None}, {metric: reason it is missing})."""
    ratios, reasons = {}, {}
    for key, label, num, den, _ in METRICS:
        missing = [LINE_ITEM_LABELS[f] for f in (num, den) if values.get(f) is None]
        if missing:
            ratios[key], reasons[key] = None, f'missing {" and ".join(missing)}'
        elif values[den] <= 0:
            ratios[key], reasons[key] = None, f'{LINE_ITEM_LABELS[den]} is zero or negative'
        else:
            ratios[key] = values[num] / values[den]
    return ratios, reasons


def pair_scores(a, b, higher_is_better=True):
    """Direction-aware relative score on a 0-100 scale; the two scores always add up to 100."""
    if a is None or b is None:
        return None, None
    spread = abs(a) + abs(b)
    score_a = 50.0 if spread == 0 else 50.0 + 50.0 * (a - b) / spread
    if not higher_is_better:
        score_a = 100.0 - score_a
    return round(score_a, 1), round(100.0 - score_a, 1)


def _metric_rows(name_a, name_b, ratios_a, ratios_b):
    rows = []
    for key, label, _, _, higher in METRICS:
        a, b = ratios_a[key], ratios_b[key]
        score_a, score_b = pair_scores(a, b, higher)
        if score_a is None:
            winner = 'N/A'
        elif score_a == score_b:
            winner = 'Tie'
        else:
            winner = name_a if score_a > score_b else name_b
        rows.append({
            'metric': key, 'label': label, 'higher_is_better': higher,
            'company_a_value': a, 'company_b_value': b,
            'difference_a_minus_b': None if a is None or b is None else a - b,
            'company_a_score': score_a, 'company_b_score': score_b, 'winner': winner,
        })
    return rows


def _overall(rows, name_a, name_b):
    scored = [r for r in rows if r['company_a_score'] is not None]
    if not scored:
        return None
    a = round(sum(r['company_a_score'] for r in scored) / len(scored), 1)
    b = round(100.0 - a, 1)
    winner = 'Tie' if a == b else (name_a if a > b else name_b)
    return {'company_a_score': a, 'company_b_score': b, 'winner': winner, 'metrics_compared': len(scored)}


def _year_list(years):
    return ', '.join(str(y) for y in sorted(years)) or 'none'


def _select_year(a, b, requested):
    common = sorted(set(a.years) & set(b.years))
    if requested is not None and str(requested).strip():
        year = parse_year(str(requested).strip())
        if year is None:
            raise ComparisonError(f'Comparison year "{requested}" is not a valid year (use e.g. 2024, FY2024 or 2023-24).')
        if year not in common:
            raise ComparisonError(
                f'Year {year} is not available in both files. {a.name} has {_year_list(a.years)}; '
                f'{b.name} has {_year_list(b.years)}.')
        return year, common
    if not common:
        raise ComparisonError(
            f'The two files have no year in common. {a.name} has {_year_list(a.years)}; {b.name} has {_year_list(b.years)}.')
    # Latest common year in which at least one ratio can be compared.
    for year in reversed(common):
        ra, _ = compute_ratios(a.years[year])
        rb, _ = compute_ratios(b.years[year])
        if any(ra[k] is not None and rb[k] is not None for k in ra):
            return year, common
    return common[-1], common


def compare(file_a, file_b, company_a_name=None, company_b_name=None, requested_year=None):
    """file_a / file_b are (filename, bytes). Returns the response `data` payload."""
    a = load_company('Company A', file_a[0], file_a[1], company_a_name)
    b = load_company('Company B', file_b[0], file_b[1], company_b_name)
    if a.name == b.name:
        a.name, b.name = f'{a.name} (A)', f'{b.name} (B)'

    year, common_years = _select_year(a, b, requested_year)
    ratios_a, reasons_a = compute_ratios(a.years[year])
    ratios_b, reasons_b = compute_ratios(b.years[year])
    rows = _metric_rows(a.name, b.name, ratios_a, ratios_b)
    overall = _overall(rows, a.name, b.name)
    if overall is None:
        raise ComparisonError(
            f'No ratio could be calculated for both companies in {year}. '
            f'{a.name}: {"; ".join(f"{METRIC_LABELS[k]} {v}" for k, v in reasons_a.items()) or "ok"}. '
            f'{b.name}: {"; ".join(f"{METRIC_LABELS[k]} {v}" for k, v in reasons_b.items()) or "ok"}.', 422)

    warnings = []
    for company, reasons in ((a, reasons_a), (b, reasons_b)):
        for key, reason in reasons.items():
            warnings.append(f'{METRIC_LABELS[key]} not calculated for {company.name} in {year}: {reason}.')

    trend = []
    for y in common_years:
        ra, _ = compute_ratios(a.years[y])
        rb, _ = compute_ratios(b.years[y])
        trend.append({'year': str(y), 'company_a': ra, 'company_b': rb,
                      'metrics': _metric_rows(a.name, b.name, ra, rb)})

    def company_payload(company, ratios):
        return {
            'company': company.name, 'file_name': company.file_name,
            'years_available': [str(y) for y in sorted(company.years)],
            'line_items': {k: v for k, v in company.years[year].items() if k in LINE_ITEM_LABELS},
            'matched_rows': company.labels, 'ratios': ratios,
        }

    return {
        'company_a': company_payload(a, ratios_a),
        'company_b': company_payload(b, ratios_b),
        'comparison': {
            'year': str(year), 'common_years': [str(y) for y in common_years],
            'overall': overall, 'metrics': rows, 'warnings': warnings,
            'scoring': 'Each ratio is scored 0-100 between the two companies as 50 + 50 x (A - B) / (|A| + |B|), '
                       'inverted for Debt / EBITDA where lower is better; the overall score is the average.',
        },
        'trend': trend,
    }
