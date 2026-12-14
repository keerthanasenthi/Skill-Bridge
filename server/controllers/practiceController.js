const Question = require('../models/Question');
const PracticeSession = require('../models/PracticeSession');
const { ALL_TOPICS } = require('../config/rolesConfig');
const ApiError = require('../utils/ApiError');

// POST /api/practice/start
const startPractice = async (req, res, next) => {
  try {
    const { topic, difficulty = 'Mixed', count = 5 } = req.body;

    if (!ALL_TOPICS.includes(topic)) {
      return next(new ApiError(400, 'Please select a valid technical topic.'));
    }

    const parsedCount = Math.min(Math.max(parseInt(count, 10) || 5, 1), 20);
    const filter = { topic };
    if (difficulty && difficulty !== 'Mixed') {
      filter.difficulty = difficulty;
    }

    // Fetch matching questions WITHOUT answers or explanations
    let questions = await Question.find(filter)
      .select('questionText options topic difficulty')
      .lean();

    // If strict difficulty filter has fewer than requested, inform clearly or return available
    if (questions.length === 0) {
      return next(
        new ApiError(
          404,
          `No ${difficulty} questions available for ${topic}. Try another difficulty or Mixed.`
        )
      );
    }

    // Shuffle and slice to requested count
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }
    const selectedQuestions = questions.slice(0, parsedCount);
    const timeLimitSeconds = selectedQuestions.length * 45;

    res.status(200).json({
      success: true,
      topic,
      difficulty,
      questionCount: selectedQuestions.length,
      timeLimitSeconds,
      questions: selectedQuestions,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/practice/submit
const submitPractice = async (req, res, next) => {
  try {
    const {
      topic,
      difficulty = 'Mixed',
      timeLimitSeconds,
      timeTakenSeconds,
      answers,
    } = req.body;

    if (!Array.isArray(answers) || answers.length === 0) {
      return next(new ApiError(400, 'Practice answers cannot be empty.'));
    }

    const questionIds = answers.map((a) => a.questionId);
    const dbQuestions = await Question.find({ _id: { $in: questionIds } })
      .select('+correctOptionIndex +explanation')
      .lean();

    const questionMap = new Map(dbQuestions.map((q) => [q._id.toString(), q]));

    let correctAnswers = 0;
    const savedAnswers = [];
    const review = [];

    for (const ans of answers) {
      const q = questionMap.get(String(ans.questionId));
      if (!q) {
        return next(new ApiError(400, `Invalid question ID: ${ans.questionId}`));
      }

      const selectedIdx =
        ans.selectedOptionIndex === null || ans.selectedOptionIndex === undefined
          ? null
          : Number(ans.selectedOptionIndex);

      const isCorrect = selectedIdx !== null && selectedIdx === q.correctOptionIndex;
      if (isCorrect) correctAnswers += 1;

      savedAnswers.push({
        question: q._id,
        selectedOptionIndex: selectedIdx,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
      });

      review.push({
        questionId: q._id,
        questionText: q.questionText,
        options: q.options,
        topic: q.topic,
        difficulty: q.difficulty,
        selectedOptionIndex: selectedIdx,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const questionCount = savedAnswers.length;
    const scorePercentage = Math.round((correctAnswers / questionCount) * 100);

    const session = await PracticeSession.create({
      user: req.user._id,
      topic,
      difficulty,
      questionCount,
      correctAnswers,
      scorePercentage,
      timeLimitSeconds: Math.max(Number(timeLimitSeconds) || questionCount * 45, 30),
      timeTakenSeconds: Math.max(Number(timeTakenSeconds) || 0, 0),
      answers: savedAnswers,
    });

    res.status(201).json({
      success: true,
      message: 'Practice session completed and saved.',
      result: {
        _id: session._id,
        topic: session.topic,
        difficulty: session.difficulty,
        questionCount: session.questionCount,
        correctAnswers: session.correctAnswers,
        scorePercentage: session.scorePercentage,
        timeLimitSeconds: session.timeLimitSeconds,
        timeTakenSeconds: session.timeTakenSeconds,
        createdAt: session.createdAt,
        review,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/practice/history
const getPracticeHistory = async (req, res, next) => {
  try {
    const sessions = await PracticeSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-answers')
      .lean();

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  startPractice,
  submitPractice,
  getPracticeHistory,
};
