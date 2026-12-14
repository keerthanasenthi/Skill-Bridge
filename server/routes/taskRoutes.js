const express = require('express');
const { body, param } = require('express-validator');
const {
  getTasks,
  createTask,
  generateRecommendedTasks,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', protect, getTasks);

router.post('/generate', protect, generateRecommendedTasks);

router.post(
  '/',
  protect,
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Task title is required.')
      .isLength({ min: 3, max: 140 })
      .withMessage('Task title must be between 3 and 140 characters.'),
    body('priority')
      .optional()
      .isIn(['High', 'Medium', 'Low'])
      .withMessage('Priority must be High, Medium, or Low.'),
    body('status')
      .optional()
      .isIn(['Pending', 'In Progress', 'Completed'])
      .withMessage('Status must be Pending, In Progress, or Completed.'),
    handleValidationErrors,
  ],
  createTask
);

router.put(
  '/:id',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid task ID.'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 140 })
      .withMessage('Task title must be between 3 and 140 characters.'),
    body('priority')
      .optional()
      .isIn(['High', 'Medium', 'Low'])
      .withMessage('Invalid priority value.'),
    body('status')
      .optional()
      .isIn(['Pending', 'In Progress', 'Completed'])
      .withMessage('Invalid status value.'),
    handleValidationErrors,
  ],
  updateTask
);

router.delete(
  '/:id',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid task ID.'),
    handleValidationErrors,
  ],
  deleteTask
);

module.exports = router;
