const express = require('express');
const {
  createScan,
  getScanById,
  listScans,
  listRecentPublicScans,
  compareScans,
  downloadScanPdf,
  downloadScanJson,
  downloadFixAll
} = require('../controllers/scanController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { scanCreateLimiter } = require('../middleware/rateLimit');
const { createScanSchema } = require('../utils/validators');

const router = express.Router();

router.post('/', optionalAuth, scanCreateLimiter, validateBody(createScanSchema), createScan);
router.get('/recent', optionalAuth, listRecentPublicScans);
router.get('/compare', requireAuth, compareScans);
router.get('/', requireAuth, listScans);
router.get('/:id/report.pdf', optionalAuth, downloadScanPdf);
router.get('/:id/report.json', optionalAuth, downloadScanJson);
router.get('/:id/fix-all', optionalAuth, downloadFixAll);
router.get('/:id', optionalAuth, getScanById);

module.exports = router;
