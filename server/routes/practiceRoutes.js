const express = require('express');
const { body } = require('express-validator');
const {
  startPractice,
  submitPractice,
  getPracticeHistory,
} = require('../controllers/practiceController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const { ALL_TOPICS } = require('../config/rolesConfig');

const router = express.Router();

router.post(
  '/start',
  protect,
  [
    body('topic')
      .notEmpty()
      .withMessage('Topic is required.')
      .isIn(ALL_TOPICS)
      .withMessage('Invalid topic selected.'),
    body('difficulty')
      .optional()
      .isIn(['Easy', 'Medium', 'Hard', 'Mixed'])
      .withMessage('Difficulty must be Easy, Medium, Hard, or Mixed.'),
    body('count')
      .optional()
      .isInt({ min: 1, max: 20 })
      .withMessage('Question count must be between 1 and 20.'),
    handleValidationErrors,
  ],
  startPractice
);

router.post(
  '/submit',
  protect,
  [
    body('topic').notEmpty().isIn(ALL_TOPICS).withMessage('Valid topic is required.'),
    body('answers')
      .isArray({ min: 1 })
      .withMessage('Practice answers cannot be empty.'),
    body('answers.*.questionId')
      .isMongoId()
      .withMessage('Each answer must reference a valid question ID.'),
    handleValidationErrors,
  ],
  submitPractice
);

router.get('/history', protect, getPracticeHistory);

module.exports = router;
