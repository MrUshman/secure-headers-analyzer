const express = require('express');
const {
  listMonitors,
  createMonitor,
  updateMonitor,
  deleteMonitor,
  runMonitorNow
} = require('../controllers/monitorController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', listMonitors);
router.post('/', createMonitor);
router.patch('/:id', updateMonitor);
router.delete('/:id', deleteMonitor);
router.post('/:id/run', runMonitorNow);

module.exports = router;
