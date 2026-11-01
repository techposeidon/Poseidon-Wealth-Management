# Financial Comparison Service

Backs the admin **Comparison** page (`/corporate-comparison`). It reads two financial statement
files, calculates ratios for both companies, scores them against each other and returns the
charts the page displays. It replaces the external `corporate-project.onrender.com` service,
which failed on every request, and keeps the same `POST /client/compare` contract.

## Run locally

```bash
cd comparison_service
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn comparison_server:app --port 8002
```

The frontend calls the deployed service (`https://poseidon-wealth-management.onrender.com`) by default.
To use a local copy, set `VITE_COMPARISON_API_URL=http://localhost:8002` before starting the frontend.

Try it with the files in `samples/` (synthetic figures, not real company data).

## Input files

`.xlsx`, `.xlsm`, `.xltx`, `.xltm` or `.csv`, up to 10 MB each. Any number of sheets; title rows
above the table are fine. Two layouts are recognised:

- **Line items down, years across** – e.g. a header row `Particulars | FY2022 | FY2023 | FY2024`.
- **Years down, line items across** – a `Year` column plus one column per line item.

Year headers can be `2024`, `FY2024`, `FY24`, `2023-24` (read as 2024), `Mar-24` or `March 2024`.
Numbers can include commas, currency/unit words (`Rs`, `crore`, `lakhs`) and `(negatives)`.

| Needed for the ratios | Row labels recognised (case/punctuation ignored) |
|---|---|
| Revenue | Revenue from Operations, Revenue, Net Sales, Sales, Turnover, Total Income |
| EBITDA | EBITDA, PBDIT – or derived as EBIT/Operating Profit + Depreciation & Amortisation |
| Net Income | Net Income, Net Profit, Profit After Tax, PAT, Profit for the Year |
| Total Equity | Total Equity, Shareholders' Equity / Funds, Net Worth |
| Current Assets / Liabilities | (Total) Current Assets, (Total) Current Liabilities |
| Total Debt | Total Debt, Total Borrowings – or Long-term + Short-term Borrowings |
| Total Assets | Total Assets |

A ratio whose inputs are missing (or whose denominator is zero/negative) is shown as N/A, and the
page lists why under **Data Notes**; the other ratios are still compared.

## Ratios and scoring

Current Ratio, Return on Equity, Return on Assets, Net Profit Margin, EBITDA Margin, Debt / EBITDA.

Each ratio is scored 0–100 between the two companies as `50 + 50 × (A − B) / (|A| + |B|)`
(inverted for Debt / EBITDA, where lower is better), so the two scores always add up to 100.
The overall score is the average over the ratios both companies have. Without a requested year,
the latest year present in both files is used.

## API

`POST /client/compare` (multipart): `file_a`, `file_b`, optional `company_a_name`,
`company_b_name`, `requested_year`.

- Success: `{ "success": true, "data": { company_a, company_b, comparison, trend, visualizations } }` –
  charts are PNG data URIs, so nothing is stored on disk.
- Failure: `{ "success": false, "error": { "message": "..." } }` with status 400/413/422/500. Every
  response, including errors, carries CORS headers so the page can show the message.

## Tests

```bash
pip install -r requirements-dev.txt
python -m pytest -q
```

## Deploying (e.g. Render)

Create a Python web service with root directory `comparison_service`, build command
`pip install -r requirements.txt` and start command
`uvicorn comparison_server:app --host 0.0.0.0 --port $PORT`. If its URL differs from the default in
`frontend/src/pages/CorporateComparisonPage.jsx`, set `VITE_COMPARISON_API_URL` to it in the frontend's
(Vercel) environment and redeploy the frontend.
Allowed browser origins are listed in `comparison_server.py`.

The pinned requirements install from prebuilt wheels on Python 3.11 to 3.14 (tested on 3.11 and 3.14;
Render's default for new services is 3.14). `.python-version` asks for 3.14; to pin an exact version
instead, set the `PYTHON_VERSION` environment variable on the service (e.g. `3.14.8`).
