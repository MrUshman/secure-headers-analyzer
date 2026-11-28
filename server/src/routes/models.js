const express = require('express');
const { trainModels, listModelRuns, compareModels } = require('../controllers/modelController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));
router.post('/train', trainModels);
router.get('/compare', compareModels);
router.get('/', listModelRuns);

module.exports = router;
