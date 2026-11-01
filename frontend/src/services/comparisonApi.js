// Client for the Financial Ratio Comparison API (POST /client/compare).
// Kept free of import.meta.env so it can be unit tested under plain Node.

// Formats comparison_service/ can read (keep in sync with SUPPORTED_EXTENSIONS in comparison_engine.py).
export const SUPPORTED_EXTENSIONS = ['.xlsx', '.xlsm', '.xltx', '.xltm', '.csv'];

// Render free-tier instances can take ~1 minute to wake up, so allow for a cold start.
export const REQUEST_TIMEOUT_MS = 120000;

const getExtension = (name = '') => {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? '' : name.slice(dot).toLowerCase();
};

// Returns an error message for an unusable file, or null if the file can be sent.
export const validateComparisonFile = (file, label) => {
  if (!file) {
    return `Please select the ${label} Excel file.`;
  }
  if (!SUPPORTED_EXTENSIONS.includes(getExtension(file.name))) {
    return `${label} file "${file.name}" is not supported. Upload an Excel workbook or CSV (${SUPPORTED_EXTENSIONS.join(', ')}).`;
  }
  if (file.size === 0) {
    return `${label} file "${file.name}" is empty.`;
  }
  return null;
};

// Turns an error response body ({ error: { message } }, FastAPI { detail }, or plain text) into a readable message.
export const extractErrorMessage = (status, text) => {
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    // Not JSON - fall through to the status/text handling below.
  }

  if (body && typeof body === 'object') {
    if (body.error?.message) return body.error.message;
    if (typeof body.detail === 'string') return body.detail;
    if (Array.isArray(body.detail)) {
      return body.detail
        .map((d) => {
          const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : '';
          return field ? `${field}: ${d.msg}` : d.msg;
        })
        .join('; ');
    }
    if (typeof body.message === 'string') return body.message;
  }

  if (status >= 500) {
    return `The comparison service failed while processing the files (HTTP ${status}). Please try again later or contact support.`;
  }
  return (text || '').trim().slice(0, 300) || `Comparison failed (HTTP ${status}).`;
};

// Checks the success payload has everything the results view reads, and returns body.data.
export const validateComparisonResult = (body) => {
  if (body?.success === false) {
    throw new Error(body.error?.message || body.message || 'Comparison failed');
  }
  const data = body?.data;
  if (
    !data?.company_a ||
    !data?.company_b ||
    !data?.comparison?.overall ||
    !Array.isArray(data.comparison.metrics)
  ) {
    throw new Error('The comparison service returned an unexpected response format.');
  }
  return data;
};

const resolveAssetUrl = (path, baseUrl) =>
  /^(https?:|data:)/i.test(path) ? path : `${baseUrl}${path}`;

// Flattens the visualizations map (including nested groups such as industry_distributions)
// into a list of { key, src } image entries.
export const collectVisualizations = (visualizations, baseUrl) => {
  const items = [];
  Object.entries(visualizations || {}).forEach(([key, value]) => {
    if (typeof value === 'string' && value) {
      items.push({ key, src: resolveAssetUrl(value, baseUrl) });
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([subKey, path]) => {
        if (typeof path === 'string' && path) {
          items.push({ key: `${key} - ${subKey}`, src: resolveAssetUrl(path, baseUrl) });
        }
      });
    }
  });
  return items;
};

export const compareCompanies = async (
  baseUrl,
  { fileA, fileB, companyAName = '', companyBName = '', year = '' },
  { timeoutMs = REQUEST_TIMEOUT_MS } = {}
) => {
  const formData = new FormData();
  if (companyAName.trim()) formData.append('company_a_name', companyAName.trim());
  if (companyBName.trim()) formData.append('company_b_name', companyBName.trim());
  if (year.trim()) formData.append('requested_year', year.trim());
  formData.append('file_a', fileA);
  formData.append('file_b', fileB);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response;
    let text;
    try {
      response = await fetch(`${baseUrl}/client/compare`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      text = await response.text();
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error(`The comparison service did not respond within ${Math.round(timeoutMs / 1000)} seconds. It may be starting up - please try again.`, { cause: err });
      }
      // Browsers also report a server error sent without CORS headers as a network failure.
      throw new Error(`Could not reach the comparison service (${baseUrl}). It may be offline, starting up, or failing on the server. Please try again shortly.`, { cause: err });
    }

    if (!response.ok) {
      throw new Error(extractErrorMessage(response.status, text));
    }

    let body;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error('The comparison service returned an invalid (non-JSON) response.');
    }
    return validateComparisonResult(body);
  } finally {
    clearTimeout(timer);
  }
};
