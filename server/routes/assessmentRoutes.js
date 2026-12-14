const express = require('express');
const { body, param } = require('express-validator');
const {
  submitAssessment,
  getAssessmentHistory,
  getAssessmentById,
} = require('../controllers/assessmentController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const { CAREER_ROLES } = require('../config/rolesConfig');

const router = express.Router();

router.post(
  '/submit',
  protect,
  [
    body('role')
      .notEmpty()
      .withMessage('Career role is required.')
      .isIn(CAREER_ROLES)
      .withMessage('Invalid career role selected.'),
    body('answers')
      .isArray({ min: 1 })
      .withMessage('Assessment answers must be a non-empty array.'),
    body('answers.*.questionId')
      .isMongoId()
      .withMessage('Each answer must reference a valid question ID.'),
    handleValidationErrors,
  ],
  submitAssessment
);

router.get('/history', protect, getAssessmentHistory);

router.get(
  '/:id',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid assessment ID.'),
    handleValidationErrors,
  ],
  getAssessmentById
);

module.exports = router;
