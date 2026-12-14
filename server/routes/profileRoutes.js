const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const { CAREER_ROLES } = require('../config/rolesConfig');

const router = express.Router();

router.get('/', protect, getProfile);

router.put(
  '/',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('targetRole')
      .optional()
      .isIn(CAREER_ROLES)
      .withMessage('Please choose a valid career role.'),
    body('college')
      .optional()
      .trim()
      .isLength({ max: 120 })
      .withMessage('College name cannot exceed 120 characters.'),
    body('graduationYear')
      .optional({ values: 'falsy' })
      .isInt({ min: 1990, max: 2035 })
      .withMessage('Graduation year must be between 1990 and 2035.'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Bio cannot exceed 300 characters.'),
    handleValidationErrors,
  ],
  updateProfile
);

module.exports = router;
