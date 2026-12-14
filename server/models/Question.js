const mongoose = require('mongoose');
const { ALL_TOPICS, CAREER_ROLES } = require('../config/rolesConfig');

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4 && arr.every((o) => Boolean(o && o.trim())),
        message: 'Each question must have exactly 4 non-empty options',
      },
    },
    correctOptionIndex: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
      select: false, // Never expose correct answer by default on read queries
    },
    explanation: {
      type: String,
      required: [true, 'Explanation is required'],
      trim: true,
      select: false, // Only revealed after submission
    },
    topic: {
      type: String,
      required: true,
      enum: ALL_TOPICS,
      index: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Easy', 'Medium', 'Hard'],
      index: true,
    },
    roles: {
      type: [String],
      enum: CAREER_ROLES,
      default: [],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

questionSchema.index({ topic: 1, difficulty: 1 });

module.exports = mongoose.model('Question', questionSchema);
