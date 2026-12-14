const Assessment = require('../models/Assessment');
const Question = require('../models/Question');
const { categorizeScore, getTopicRecommendation } = require('../utils/skillHelpers');
const ApiError = require('../utils/ApiError');

// POST /api/assessments/submit
const submitAssessment = async (req, res, next) => {
  try {
    const {
      role,
      topics,
      timeLimitSeconds,
      timeTakenSeconds,
      answers,
    } = req.body;

    if (!Array.isArray(answers) || answers.length === 0) {
      return next(new ApiError(400, 'Assessment answers cannot be empty.'));
    }

    const questionIds = answers.map((a) => a.questionId);
    // Explicitly select correctOptionIndex and explanation ONLY on the server for grading
    const dbQuestions = await Question.find({ _id: { $in: questionIds } })
      .select('+correctOptionIndex +explanation')
      .lean();

    const questionMap = new Map(dbQuestions.map((q) => [q._id.toString(), q]));

    let correctAnswers = 0;
    const topicStats = new Map();
    const gradedAnswers = [];
    const detailedReview = [];

    for (const ans of answers) {
      const q = questionMap.get(String(ans.questionId));
      if (!q) {
        return next(new ApiError(400, `Invalid question ID in submission: ${ans.questionId}`));
      }

      const selectedIdx =
        ans.selectedOptionIndex === null || ans.selectedOptionIndex === undefined
          ? null
          : Number(ans.selectedOptionIndex);

      const isCorrect = selectedIdx !== null && selectedIdx === q.correctOptionIndex;
      if (isCorrect) correctAnswers += 1;

      const tStat = topicStats.get(q.topic) || { total: 0, correct: 0 };
      tStat.total += 1;
      if (isCorrect) tStat.correct += 1;
      topicStats.set(q.topic, tStat);

      gradedAnswers.push({
        question: q._id,
        topic: q.topic,
        selectedOptionIndex: selectedIdx,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
      });

      detailedReview.push({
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

    const totalQuestions = gradedAnswers.length;
    const scorePercentage = Math.round((correctAnswers / totalQuestions) * 100);

    const topicBreakdown = Array.from(topicStats.entries()).map(([topic, stat]) => {
      const topicScore = Math.round((stat.correct / stat.total) * 100);
      const category = categorizeScore(topicScore);
      return {
        topic,
        totalQuestions: stat.total,
        correctAnswers: stat.correct,
        scorePercentage: topicScore,
        category,
      };
    });

    const resolvedTopics =
      Array.isArray(topics) && topics.length > 0
        ? topics
        : Array.from(topicStats.keys());

    const assessment = await Assessment.create({
      user: req.user._id,
      role,
      topics: resolvedTopics,
      totalQuestions,
      correctAnswers,
      scorePercentage,
      timeLimitSeconds: Math.max(Number(timeLimitSeconds) || totalQuestions * 60, 60),
      timeTakenSeconds: Math.max(Number(timeTakenSeconds) || 0, 0),
      answers: gradedAnswers,
      topicBreakdown,
    });

    const topicBreakdownWithAdvice = topicBreakdown.map((item) => ({
      ...item,
      recommendation: getTopicRecommendation(item.topic, item.category),
    }));

    res.status(201).json({
      success: true,
      message: 'Assessment submitted and graded successfully.',
      assessment: {
        _id: assessment._id,
        role: assessment.role,
        topics: assessment.topics,
        totalQuestions: assessment.totalQuestions,
        correctAnswers: assessment.correctAnswers,
        scorePercentage: assessment.scorePercentage,
        timeLimitSeconds: assessment.timeLimitSeconds,
        timeTakenSeconds: assessment.timeTakenSeconds,
        topicBreakdown: topicBreakdownWithAdvice,
        createdAt: assessment.createdAt,
        review: detailedReview,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/assessments/history
const getAssessmentHistory = async (req, res, next) => {
  try {
    const assessments = await Assessment.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-answers')
      .lean();

    res.status(200).json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/assessments/:id
const getAssessmentById = async (req, res, next) => {
  try {
    const assessment = await Assessment.findById(req.params.id)
      .populate({
        path: 'answers.question',
        select: 'questionText options topic difficulty +explanation +correctOptionIndex',
      })
      .lean();

    if (!assessment) {
      return next(new ApiError(404, 'Assessment record not found.'));
    }

    // Isolate user records: forbid accessing another user's assessment
    if (assessment.user.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You are not authorized to view this assessment.'));
    }

    const review = (assessment.answers || []).map((a) => ({
      questionId: a.question?._id || a.question,
      questionText: a.question?.questionText || 'Question unavailable',
      options: a.question?.options || [],
      topic: a.topic || a.question?.topic,
      difficulty: a.question?.difficulty || 'Medium',
      selectedOptionIndex: a.selectedOptionIndex,
      correctOptionIndex: a.correctOptionIndex,
      isCorrect: a.isCorrect,
      explanation: a.question?.explanation || '',
    }));

    const topicBreakdownWithAdvice = (assessment.topicBreakdown || []).map((item) => ({
      ...item,
      recommendation: getTopicRecommendation(item.topic, item.category),
    }));

    res.status(200).json({
      success: true,
      assessment: {
        _id: assessment._id,
        role: assessment.role,
        topics: assessment.topics,
        totalQuestions: assessment.totalQuestions,
        correctAnswers: assessment.correctAnswers,
        scorePercentage: assessment.scorePercentage,
        timeLimitSeconds: assessment.timeLimitSeconds,
        timeTakenSeconds: assessment.timeTakenSeconds,
        topicBreakdown: topicBreakdownWithAdvice,
        createdAt: assessment.createdAt,
        review,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitAssessment,
  getAssessmentHistory,
  getAssessmentById,
};
