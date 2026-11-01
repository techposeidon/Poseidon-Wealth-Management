# comparison_server.py
"""
Financial Ratio Comparison API - backs the admin "Comparison" page (/corporate-comparison).

POST /client/compare  (multipart/form-data)
    file_a, file_b        Excel (.xlsx/.xlsm/.xltx/.xltm) or CSV financial statements
    company_a_name/_b     optional display names (default: file names)
    requested_year        optional, e.g. 2024 / FY2024 / 2023-24 (default: latest year in both files)

Success: { success: true, data: { company_a, company_b, comparison, trend, visualizations } }
Failure: { success: false, error: { message } } with a 4xx/5xx status - always with CORS headers.
"""
import logging
import os
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, File, Form, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from comparison_charts import build_charts
from comparison_engine import MAX_FILE_BYTES, ComparisonError, compare

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Poseidon Financial Comparison API", version="1.0.0")


def error_response(status_code, message):
    return JSONResponse(status_code=status_code, content={"success": False, "error": {"message": message}})


# Registered before CORSMiddleware so CORS wraps it: unexpected errors still reach the browser
# as readable JSON instead of a bare 500 that the browser hides as "Failed to fetch".
@app.middleware("http")
async def catch_unexpected_errors(request: Request, call_next):
    try:
        return await call_next(request)
    except Exception:
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return error_response(500, "Unexpected server error while comparing the files. Please try again.")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://new-website-ten-alpha.vercel.app",
        "https://www.planposeidon.com",
        "https://planposeidon.com",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app|http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    problems = "; ".join(f"{err['loc'][-1]}: {err['msg']}" for err in exc.errors())
    return error_response(422, f"Invalid request - {problems}")


async def read_upload(upload: UploadFile):
    content = await upload.read(MAX_FILE_BYTES + 1)
    if len(content) > MAX_FILE_BYTES:
        raise ComparisonError(f'File "{upload.filename}" is larger than {MAX_FILE_BYTES // (1024 * 1024)} MB.', 413)
    return upload.filename or "upload", content


@app.get("/")
async def health():
    return {"success": True, "status": "running", "service": "financial-comparison", "version": app.version,
            "timestamp": datetime.now().isoformat()}


@app.post("/client/compare")
async def compare_companies(
    file_a: Optional[UploadFile] = File(None),
    file_b: Optional[UploadFile] = File(None),
    company_a_name: Optional[str] = Form(None),
    company_b_name: Optional[str] = Form(None),
    requested_year: Optional[str] = Form(None),
):
    if file_a is None or file_b is None:
        return error_response(400, "Please upload both files (Company A and Company B).")
    try:
        upload_a = await read_upload(file_a)
        upload_b = await read_upload(file_b)
        logger.info("Comparing %s (%d bytes) vs %s (%d bytes), year=%s",
                    upload_a[0], len(upload_a[1]), upload_b[0], len(upload_b[1]), requested_year or "latest")
        data = await run_in_threadpool(compare, upload_a, upload_b, company_a_name, company_b_name, requested_year)
    except ComparisonError as exc:
        logger.info("Comparison rejected: %s", exc.message)
        return error_response(exc.status_code, exc.message)

    charts, chart_warnings = await run_in_threadpool(build_charts, data)
    data["visualizations"] = charts
    data["comparison"]["warnings"].extend(chart_warnings)
    return {"success": True, "data": data}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", 8002)))
