# Run from comparison_service/:  python -m pytest -q
import base64
import io
import os
import re
import zipfile
from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from openpyxl import Workbook

import comparison_charts
import comparison_server
from comparison_engine import ComparisonError, compare, load_company, pair_scores, parse_number, parse_year

SAMPLES = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'samples')
PNG_SIGNATURE = b'\x89PNG\r\n\x1a\n'


def sample(name):
    with open(os.path.join(SAMPLES, name), 'rb') as f:
        return name, f.read()


def xlsx(sheets, template=False):
    wb = Workbook()
    wb.remove(wb.active)
    for title, rows in sheets.items():
        ws = wb.create_sheet(title)
        for row in rows:
            ws.append(row)
    wb.template = template
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


FULL_ROWS = [
    ['Particulars', 2023, 2024],
    ['Revenue', 1000, 1200],
    ['EBITDA', 200, 240],
    ['Net Income', 100, 130],
    ['Total Equity', 800, 900],
    ['Current Assets', 500, 600],
    ['Current Liabilities', 250, 300],
    ['Total Debt', 400, 360],
    ['Total Assets', 2000, 2100],
]


# ---------------------------------------------------------------- cell parsing
@pytest.mark.parametrize('cell', [2024, 2024.0, '2024', 'FY2024', 'FY 2024', "FY'24", 'FY24', '2023-24', '2023/24',
                                  '2023-2024', 'Mar-24', 'March 2024', datetime(2024, 3, 31), '2024E', ' fy2024 ',
                                  '31-03-2024', '31/03/24', '31.03.2024', '2024-03-31', '31-Mar-24', '31 March 2024',
                                  'March 31, 2024', 'As at 31 March 2024', 'For the year ended 31.03.2024',
                                  'Year ending March 31, 2024', 'Mar 2024 (Audited)', '2024 (Rs Cr)'])
def test_parse_year_variants(cell):
    assert parse_year(cell) == 2024


@pytest.mark.parametrize('cell', ['Revenue', 1500, 12.5, None, True, '2023-25', '', 'Q1'])
def test_parse_year_rejects_non_years(cell):
    assert parse_year(cell) is None


@pytest.mark.parametrize('cell,expected', [
    (1234, 1234.0), ('1,23,456', 123456.0), ('(250)', -250.0), ('₹ 1,200 crore', 1200.0), ('Rs. 75.5', 75.5),
    ('-', None), ('n/a', None), ('12%', None), ('abc', None), (float('nan'), None), ('inf', None), (None, None),
])
def test_parse_number(cell, expected):
    assert parse_number(cell) == expected


# ---------------------------------------------------------------- layouts
def test_multi_sheet_workbook_with_title_rows_and_fy_headers():
    company = load_company('Company A', *sample('sample_large_company.xlsx'))
    assert sorted(company.years) == [2022, 2023, 2024]
    assert company.years[2024]['revenue'] == 900000
    assert company.years[2024]['total_debt'] == 320000
    assert company.labels['net_income'] == 'Profit After Tax'
    assert 'Other Income' not in company.labels.values()


def test_derived_ebitda_and_debt():
    company = load_company('Company B', *sample('sample_small_business.xlsx'))
    assert company.years[2024]['ebitda'] == 210 + 60
    assert company.years[2024]['total_debt'] == 190 + 120


def test_long_format():
    data = xlsx({'Data': [['Year', 'Revenue', 'EBITDA', 'Net Profit', 'Total Equity'],
                          ['FY2023', 100, 20, 8, 50], ['FY2024', 120, 25, 10, 55]]})
    company = load_company('Company A', 'long.xlsx', data)
    assert company.years[2024] == {'revenue': 120, 'ebitda': 25, 'net_income': 10, 'total_equity': 55}


def test_numbered_labels_units_and_text_numbers():
    data = xlsx({'P&L': [['Statement (Rs crore)'], [], ['', '2022-23', '2023-24'],
                         ['1. Revenue from operations (net)', '1,000', '1,200'], ['a) EBITDA', '200', '(10)'],
                         ["Shareholders' Funds", '500', '520']]})
    company = load_company('Company A', 'x.xlsx', data)
    assert company.years[2024] == {'revenue': 1200, 'ebitda': -10, 'total_equity': 520}


def test_better_alias_wins_over_weaker_one():
    data = xlsx({'S': [['Item', 2024], ['Total Income', 1100], ['Revenue from Operations', 1000]]})
    assert load_company('Company A', 'x.xlsx', data).years[2024]['revenue'] == 1000


def test_csv_with_semicolons():
    data = 'Line item;2023;2024\nRevenue;1000;1200\nNet Income;100;130\n'.encode()
    company = load_company('Company A', 'x.csv', data)
    assert company.years[2024] == {'revenue': 1200, 'net_income': 130}


def test_wrong_stored_dimension_does_not_truncate_the_sheet():
    # Some exporters write <dimension ref="A1"/> whatever the sheet holds; read-only openpyxl trusted it.
    src = zipfile.ZipFile(io.BytesIO(xlsx({'S': FULL_ROWS})))
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w') as out:
        for item in src.infolist():
            data = src.read(item.filename)
            if item.filename.startswith('xl/worksheets/'):
                data = re.sub(rb'<dimension ref="[^"]*"\s*/>', b'<dimension ref="A1"/>', data)
            out.writestr(item, data)
    company = load_company('Company A', 'export.xlsx', buf.getvalue())
    assert sorted(company.years) == [2023, 2024]
    assert company.years[2024]['total_assets'] == 2100


def test_statement_style_date_headers():
    data = xlsx({'BS': [['Particulars', 'Note No.', 'As at 31 March 2024', 'As at 31 March 2023'],
                        ['Revenue from operations', '22', 1200, 1000], ['Total Equity', '3', 900, 800]]})
    company = load_company('Company A', 'x.xlsx', data)
    assert company.years[2024] == {'revenue': 1200, 'total_equity': 900}
    assert company.years[2023] == {'revenue': 1000, 'total_equity': 800}


def test_template_workbook_extension_accepted():
    company = load_company('Company A', 'x.xltx', xlsx({'S': FULL_ROWS}, template=True))
    assert company.years[2024]['revenue'] == 1200


# ---------------------------------------------------------------- invalid input
@pytest.mark.parametrize('filename,content,message', [
    ('a.xlsx', b'', 'is empty'),
    ('a.xlsx', b'this is not a zip file', 'could not be read as an Excel workbook'),
    ('a.pdf', b'%PDF-1.4', 'is not supported'),
    ('a.xls', b'\xd0\xcf\x11\xe0', 'is not supported'),
    ('a.csv', b'hello,world\nfoo,bar\n', 'could not find any recognised financial line items'),
])
def test_invalid_files(filename, content, message):
    with pytest.raises(ComparisonError) as err:
        load_company('Company A', filename, content)
    assert message in err.value.message
    assert filename in err.value.message


def test_empty_workbook():
    with pytest.raises(ComparisonError, match='contains no data'):
        load_company('Company A', 'blank.xlsx', xlsx({'S': []}))


# ---------------------------------------------------------------- ratios & scoring
def test_sample_comparison_ratios_and_scores():
    data = compare(sample('sample_large_company.xlsx'), sample('sample_small_business.xlsx'), 'Large Co', 'Small Biz')
    comp = data['comparison']
    assert comp['year'] == '2024'
    assert comp['common_years'] == ['2022', '2023', '2024']
    metrics = {m['metric']: m for m in comp['metrics']}
    assert metrics['current_ratio']['company_a_value'] == pytest.approx(380000 / 320000)
    assert metrics['roe']['company_b_value'] == pytest.approx(120 / 690)
    assert metrics['ebitda_margin']['company_b_value'] == pytest.approx(270 / 1800)
    assert metrics['debt_ebitda']['company_a_value'] == pytest.approx(2.0)
    assert metrics['debt_ebitda']['winner'] == 'Small Biz'            # lower debt/EBITDA wins
    assert metrics['net_margin']['winner'] == 'Large Co'
    for m in comp['metrics']:
        assert m['company_a_score'] + m['company_b_score'] == pytest.approx(100)
        assert m['difference_a_minus_b'] == pytest.approx(m['company_a_value'] - m['company_b_value'])
    assert comp['overall'] == {'company_a_score': 41.7, 'company_b_score': 58.3, 'winner': 'Small Biz', 'metrics_compared': 6}
    assert comp['warnings'] == []


def test_pair_scores():
    assert pair_scores(1, 1) == (50.0, 50.0)
    assert pair_scores(0, 0) == (50.0, 50.0)
    assert pair_scores(0.2, 0.1) == (66.7, 33.3)
    assert pair_scores(-0.05, 0.1) == (0.0, 100.0)
    assert pair_scores(2.0, 1.0, higher_is_better=False) == (33.3, 66.7)
    assert pair_scores(None, 1) == (None, None)


def test_missing_rows_skip_only_affected_ratios():
    without_debt = [r for r in FULL_ROWS if r[0] != 'Total Debt']
    data = compare(('a.xlsx', xlsx({'S': FULL_ROWS})), ('b.xlsx', xlsx({'S': without_debt})))
    metrics = {m['metric']: m for m in data['comparison']['metrics']}
    assert metrics['debt_ebitda']['company_b_value'] is None
    assert metrics['debt_ebitda']['winner'] == 'N/A'
    assert data['comparison']['overall']['metrics_compared'] == 5
    assert any('Debt / EBITDA not calculated for b in 2024: missing Total Debt' in w for w in data['comparison']['warnings'])


def test_negative_equity_is_not_scored():
    rows = [r if r[0] != 'Total Equity' else ['Total Equity', -50, -40] for r in FULL_ROWS]
    data = compare(('a.xlsx', xlsx({'S': FULL_ROWS})), ('b.xlsx', xlsx({'S': rows})))
    roe = next(m for m in data['comparison']['metrics'] if m['metric'] == 'roe')
    assert roe['company_b_value'] is None
    assert any('Total Equity is zero or negative' in w for w in data['comparison']['warnings'])


def test_no_comparable_ratio_is_a_422():
    a = xlsx({'S': [['Item', 2024], ['Revenue', 100]]})
    b = xlsx({'S': [['Item', 2024], ['Net Income', 10]]})
    with pytest.raises(ComparisonError) as err:
        compare(('a.xlsx', a), ('b.xlsx', b))
    assert err.value.status_code == 422
    assert 'No ratio could be calculated for both companies in 2024' in err.value.message


def test_identical_names_are_disambiguated():
    data = compare(('report.xlsx', xlsx({'S': FULL_ROWS})), ('report.xlsx', xlsx({'S': FULL_ROWS})))
    assert data['company_a']['company'] == 'report (A)'
    assert data['company_b']['company'] == 'report (B)'
    assert data['comparison']['overall']['winner'] == 'Tie'


# ---------------------------------------------------------------- year selection
@pytest.mark.parametrize('requested', ['2023', 'FY2023', '2022-23', ' 2023 '])
def test_requested_year(requested):
    data = compare(sample('sample_large_company.xlsx'), sample('sample_small_business.xlsx'), requested_year=requested)
    assert data['comparison']['year'] == '2023'


def test_requested_year_not_in_both_files():
    with pytest.raises(ComparisonError, match=r'Year 2030 is not available in both files\. .* has 2022, 2023, 2024'):
        compare(sample('sample_large_company.xlsx'), sample('sample_small_business.xlsx'), requested_year='2030')


def test_invalid_requested_year():
    with pytest.raises(ComparisonError, match='is not a valid year'):
        compare(sample('sample_large_company.xlsx'), sample('sample_small_business.xlsx'), requested_year='latest please')


def test_no_common_year():
    b = xlsx({'S': [['Item', 2019, 2020]] + [[r[0], r[1], r[2]] for r in FULL_ROWS[1:]]})
    with pytest.raises(ComparisonError, match='no year in common'):
        compare(('a.xlsx', xlsx({'S': FULL_ROWS})), ('b.xlsx', b))


def test_latest_year_without_comparable_data_falls_back():
    a = xlsx({'S': [['Item', 2023, 2024], ['Revenue', 100, 120], ['Net Income', 10, None]]})
    b = xlsx({'S': [['Item', 2023, 2024], ['Revenue', 50, 60], ['Net Income', 4, None]]})
    assert compare(('a.xlsx', a), ('b.xlsx', b))['comparison']['year'] == '2023'


# ---------------------------------------------------------------- API
@pytest.fixture
def client():
    return TestClient(comparison_server.app)


def post(client, files, data=None, origin='http://localhost:5173'):
    return client.post('/client/compare', files=files, data=data or {}, headers={'Origin': origin})


def png(data_uri):
    assert data_uri.startswith('data:image/png;base64,')
    return base64.b64decode(data_uri.split(',', 1)[1])


def test_health(client):
    r = client.get('/')
    assert r.status_code == 200 and r.json()['status'] == 'running'


def test_compare_success_matches_the_frontend_contract(client):
    files = {'file_a': sample('sample_large_company.xlsx'), 'file_b': sample('sample_small_business.xlsx')}
    r = post(client, files, {'company_a_name': 'Large Co', 'company_b_name': 'Small Biz'})
    assert r.status_code == 200
    assert r.headers['access-control-allow-origin'] == 'http://localhost:5173'
    body = r.json()
    assert body['success'] is True
    d = body['data']
    assert d['company_a']['company'] == 'Large Co' and d['company_b']['company'] == 'Small Biz'
    assert set(d['comparison']['overall']) >= {'company_a_score', 'company_b_score', 'winner'}
    assert d['comparison']['year'] == '2024'
    for m in d['comparison']['metrics']:
        assert set(m) >= {'metric', 'company_a_value', 'company_b_value', 'difference_a_minus_b',
                          'company_a_score', 'company_b_score', 'winner'}
    assert set(d['visualizations']) == {'bar_comparison', 'performance_difference', 'trend', 'heatmap'}
    for uri in d['visualizations'].values():
        assert png(uri).startswith(PNG_SIGNATURE)


def test_single_year_files_skip_trend_charts(client):
    single = [[r[0], r[2]] if i else ['Item', 2024] for i, r in enumerate(FULL_ROWS)]
    r = post(client, {'file_a': ('a.xlsx', xlsx({'S': single})), 'file_b': ('b.xlsx', xlsx({'S': single}))})
    assert r.status_code == 200
    assert set(r.json()['data']['visualizations']) == {'bar_comparison', 'performance_difference'}


def test_requested_year_form_field(client):
    files = {'file_a': sample('sample_large_company.xlsx'), 'file_b': sample('sample_small_business.xlsx')}
    assert post(client, files, {'requested_year': 'FY2022'}).json()['data']['comparison']['year'] == '2022'


def test_missing_file_is_a_json_400_with_cors(client):
    r = post(client, {'file_a': sample('sample_large_company.xlsx')})
    assert r.status_code == 400
    assert r.json() == {'success': False, 'error': {'message': 'Please upload both files (Company A and Company B).'}}
    assert r.headers['access-control-allow-origin'] == 'http://localhost:5173'


def test_bad_file_is_a_json_400_with_cors(client):
    r = post(client, {'file_a': ('a.xlsx', b'garbage'), 'file_b': sample('sample_small_business.xlsx')},
             origin='https://www.planposeidon.com')
    assert r.status_code == 400
    assert 'could not be read as an Excel workbook' in r.json()['error']['message']
    assert r.headers['access-control-allow-origin'] == 'https://www.planposeidon.com'


def test_oversized_file_is_413(client, monkeypatch):
    monkeypatch.setattr(comparison_server, 'MAX_FILE_BYTES', 1000)
    r = post(client, {'file_a': sample('sample_large_company.xlsx'), 'file_b': sample('sample_small_business.xlsx')})
    assert r.status_code == 413
    assert 'larger than' in r.json()['error']['message']


def test_unexpected_error_is_a_json_500_with_cors(client, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError('simulated crash')
    monkeypatch.setattr(comparison_server, 'compare', boom)
    r = post(client, {'file_a': sample('sample_large_company.xlsx'), 'file_b': sample('sample_small_business.xlsx')},
             origin='https://new-website-ten-alpha.vercel.app')
    assert r.status_code == 500
    assert r.json()['success'] is False
    assert 'simulated' not in r.json()['error']['message']
    assert r.headers['access-control-allow-origin'] == 'https://new-website-ten-alpha.vercel.app'


def test_failing_chart_is_skipped_not_fatal(client, monkeypatch):
    def boom(*args, **kwargs):
        raise ValueError('chart bug')
    monkeypatch.setattr(comparison_charts, 'ratio_bars', boom)
    r = post(client, {'file_a': sample('sample_large_company.xlsx'), 'file_b': sample('sample_small_business.xlsx')})
    assert r.status_code == 200
    d = r.json()['data']
    assert 'bar_comparison' not in d['visualizations'] and 'heatmap' in d['visualizations']
    assert any('bar comparison chart could not be generated' in w for w in d['comparison']['warnings'])


@pytest.mark.parametrize('origin,allowed', [
    ('http://localhost:5173', True), ('http://localhost:4173', True), ('https://new-website-ten-alpha.vercel.app', True),
    ('https://preview-abc.vercel.app', True), ('https://www.planposeidon.com', True), ('https://evil.example.com', False),
])
def test_cors_preflight(client, origin, allowed):
    r = client.options('/client/compare', headers={'Origin': origin, 'Access-Control-Request-Method': 'POST'})
    assert (r.headers.get('access-control-allow-origin') == origin) is allowed
