const express = require('express');
const multer = require('multer');
const { createBatch, listBatches, getBatchStats } = require('../controllers/batchController');
const { requireAuth, requireRole } = require('../middleware/auth');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }
});

const router = express.Router();

router.use(requireAuth, requireRole('analyst', 'admin'));
router.post('/', upload.single('file'), createBatch);
router.get('/', listBatches);
router.get('/:id', getBatchStats);

module.exports = router;
