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
const { requireAuth } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { scanCreateLimiter } = require('../middleware/rateLimit');
const { createScanSchema } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);
router.post('/', scanCreateLimiter, validateBody(createScanSchema), createScan);
router.get('/recent', listRecentPublicScans);
router.get('/compare', compareScans);
router.get('/', listScans);
router.get('/:id/report.pdf', downloadScanPdf);
router.get('/:id/report.json', downloadScanJson);
router.get('/:id/fix-all', downloadFixAll);
router.get('/:id', getScanById);

module.exports = router;
