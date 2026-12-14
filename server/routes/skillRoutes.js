const express = require('express');
const { getSkillAnalysis, getJobReadiness } = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/analysis', protect, getSkillAnalysis);
router.get('/readiness', protect, getJobReadiness);

module.exports = router;
