// ============ FINANCIAL RATIO COMPARISON ROUTES ============
// Mounted by server.js under /api/admin/comparison behind the admin auth middleware.
const express = require('express');
const multer = require('multer');
const { compareFinancialReports, ComparisonError, MAX_FILE_BYTES } = require('../utils/financialComparison');

const router = express.Router();

// Files stay in memory: they are parsed once and never written to disk.
const uploadReports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 2, fields: 10 },
}).fields([
  { name: 'file_a', maxCount: 1 },
  { name: 'file_b', maxCount: 1 },
]);

const uploadErrorResponse = (error) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return [413, `Each Excel file must be ${MAX_FILE_BYTES / (1024 * 1024)} MB or smaller.`];
  }
  if (error instanceof multer.MulterError) {
    return [400, 'Upload exactly one Excel file for Company A and one for Company B.'];
  }
  return [400, 'The upload could not be read. Please select the files again and retry.'];
};

// POST /compare (multipart): file_a, file_b, optional company_a_name, company_b_name, requested_year
router.post('/compare', (req, res) => {
  uploadReports(req, res, async (uploadError) => {
    if (uploadError) {
      const [status, message] = uploadErrorResponse(uploadError);
      return res.status(status).json({ success: false, message });
    }

    try {
      const data = await compareFinancialReports({
        fileA: req.files?.file_a?.[0],
        fileB: req.files?.file_b?.[0],
        companyAName: req.body.company_a_name,
        companyBName: req.body.company_b_name,
        requestedYear: req.body.requested_year,
      });
      res.json({ success: true, data });
    } catch (error) {
      if (error instanceof ComparisonError) {
        return res.status(error.status).json({ success: false, message: error.message });
      }
      console.error('Financial comparison error:', error);
      res.status(500).json({ success: false, message: 'Unexpected error while comparing the reports. Please try again.' });
    }
  });
});

module.exports = router;
