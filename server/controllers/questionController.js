const Question = require('../models/Question');
const { CAREER_ROLES, ALL_TOPICS, ROLE_CONFIG } = require('../config/rolesConfig');
const ApiError = require('../utils/ApiError');

// GET /api/questions/topics
const getTopicsMetadata = async (req, res, next) => {
  try {
    const counts = await Question.aggregate([
      {
        $group: {
          _id: { topic: '$topic', difficulty: '$difficulty' },
          count: { $sum: 1 },
        },
      },
    ]);

    const topicStats = {};
    for (const topic of ALL_TOPICS) {
      topicStats[topic] = { total: 0, Easy: 0, Medium: 0, Hard: 0 };
    }

    for (const row of counts) {
      const { topic, difficulty } = row._id;
      if (topicStats[topic]) {
        topicStats[topic][difficulty] = row.count;
        topicStats[topic].total += row.count;
      }
    }

    res.status(200).json({
      success: true,
      roles: CAREER_ROLES,
      roleConfig: ROLE_CONFIG,
      topics: ALL_TOPICS,
      topicStats,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/questions
// Public/authenticated read of questions WITHOUT correct answers or explanations
const getQuestions = async (req, res, next) => {
  try {
    const { topic, difficulty, role, limit = 20 } = req.query;
    const filter = {};

    if (topic) filter.topic = topic;
    if (difficulty && difficulty !== 'Mixed') filter.difficulty = difficulty;
    if (role) filter.roles = role;

    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);

    // Explicit projection ensures correctOptionIndex and explanation are never leaked
    const questions = await Question.find(filter)
      .select('questionText options topic difficulty roles')
      .limit(parsedLimit)
      .lean();

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/questions/assessment
// Fetches randomized questions across selected topics for a role assessment
const getAssessmentQuestions = async (req, res, next) => {
  try {
    const { role, topics, limit = 15 } = req.query;

    let selectedTopics = [];
    if (topics) {
      selectedTopics = topics
        .split(',')
        .map((t) => t.trim())
        .filter((t) => ALL_TOPICS.includes(t));
    } else if (role && ROLE_CONFIG[role]) {
      selectedTopics = ROLE_CONFIG[role].topics;
    }

    if (selectedTopics.length === 0) {
      return next(
        new ApiError(400, 'Please select at least one valid technical topic.')
      );
    }

    const requestedTotal = Math.min(Math.max(parseInt(limit, 10) || 15, 5), 40);

    // Fetch matching questions without exposing answers or explanations
    const pool = await Question.find({ topic: { $in: selectedTopics } })
      .select('questionText options topic difficulty roles')
      .lean();

    if (pool.length === 0) {
      return next(
        new ApiError(404, 'No questions found for the selected topics.')
      );
    }

    // Group by topic to distribute questions evenly across chosen topics
    const byTopic = new Map();
    for (const q of pool) {
      if (!byTopic.has(q.topic)) byTopic.set(q.topic, []);
      byTopic.get(q.topic).push(q);
    }

    // Shuffle helper (Fisher-Yates)
    const shuffle = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    for (const [t, list] of byTopic.entries()) {
      byTopic.set(t, shuffle(list));
    }

    // Round-robin pick across topics so all selected topics are represented
    const selected = [];
    let exhausted = false;
    while (selected.length < requestedTotal && !exhausted) {
      exhausted = true;
      for (const topic of selectedTopics) {
        const bucket = byTopic.get(topic);
        if (bucket && bucket.length > 0 && selected.length < requestedTotal) {
          selected.push(bucket.pop());
          exhausted = false;
        }
      }
    }

    const finalQuestions = shuffle(selected);
    // 60 seconds per question as default assessment timer
    const timeLimitSeconds = finalQuestions.length * 60;

    res.status(200).json({
      success: true,
      role: role || 'Full Stack Developer',
      topics: selectedTopics,
      totalQuestions: finalQuestions.length,
      timeLimitSeconds,
      questions: finalQuestions,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTopicsMetadata,
  getQuestions,
  getAssessmentQuestions,
};
