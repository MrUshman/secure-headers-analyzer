const express = require('express');
const { exportDataset } = require('../controllers/datasetController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/export', requireAuth, requireRole('admin'), exportDataset);

module.exports = router;
