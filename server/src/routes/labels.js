const express = require('express');
const { getLabelQueue, submitLabel, getLabelStats } = require('../controllers/labelController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { createLabelSchema } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth, requireRole('analyst', 'admin'));
router.get('/queue', getLabelQueue);
router.get('/stats', getLabelStats);
router.post('/', validateBody(createLabelSchema), submitLabel);

module.exports = router;
