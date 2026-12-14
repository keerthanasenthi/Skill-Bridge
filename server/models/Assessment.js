const mongoose = require('mongoose');
const { CAREER_ROLES } = require('../config/rolesConfig');

const assessmentAnswerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    topic: {
      type: String,
      required: true,
    },
    selectedOptionIndex: {
      type: Number,
      default: null, // null indicates unanswered
    },
    correctOptionIndex: {
      type: Number,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
  },
  { _id: false }
);

const topicBreakdownSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
    },
    correctAnswers: {
      type: Number,
      required: true,
      min: 0,
    },
    scorePercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      enum: ['Strong', 'Good', 'Needs Improvement', 'Weak'],
      required: true,
    },
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: CAREER_ROLES,
      required: true,
    },
    topics: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one topic is required for an assessment',
      },
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
    },
    correctAnswers: {
      type: Number,
      required: true,
      min: 0,
    },
    scorePercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    timeLimitSeconds: {
      type: Number,
      required: true,
      min: 60,
    },
    timeTakenSeconds: {
      type: Number,
      required: true,
      min: 0,
    },
    answers: {
      type: [assessmentAnswerSchema],
      default: [],
    },
    topicBreakdown: {
      type: [topicBreakdownSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['completed'],
      default: 'completed',
    },
  },
  {
    timestamps: true,
  }
);

assessmentSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Assessment', assessmentSchema);
