const mongoose = require('mongoose');
const { ALL_TOPICS } = require('../config/rolesConfig');

const practiceAnswerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedOptionIndex: {
      type: Number,
      default: null,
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

const practiceSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    topic: {
      type: String,
      required: true,
      enum: ALL_TOPICS,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Easy', 'Medium', 'Hard', 'Mixed'],
      default: 'Mixed',
    },
    questionCount: {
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
      min: 30,
    },
    timeTakenSeconds: {
      type: Number,
      required: true,
      min: 0,
    },
    answers: {
      type: [practiceAnswerSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

practiceSessionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('PracticeSession', practiceSessionSchema);
