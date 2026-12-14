const express = require('express');
const {
  getTopicsMetadata,
  getQuestions,
  getAssessmentQuestions,
} = require('../controllers/questionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/topics', protect, getTopicsMetadata);
router.get('/assessment', protect, getAssessmentQuestions);
router.get('/', protect, getQuestions);

module.exports = router;
