const Assessment = require('../models/Assessment');
const LearningTask = require('../models/LearningTask');
const PracticeSession = require('../models/PracticeSession');
const { getUserTopicPerformance } = require('../services/skillService');

// GET /api/analytics
const getAnalyticsData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      { assessments, topicAnalysis },
      tasks,
      practiceSessions,
    ] = await Promise.all([
      getUserTopicPerformance(userId),
      LearningTask.find({ user: userId }).lean(),
      PracticeSession.find({ user: userId }).sort({ createdAt: 1 }).lean(),
    ]);

    // Chronological assessment trend (oldest -> newest)
    const chronologicalAssessments = [...assessments].reverse();
    const assessmentTrend = chronologicalAssessments.map((a, idx) => ({
      attempt: `#${idx + 1}`,
      date: new Date(a.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      role: a.role,
      score: a.scorePercentage,
    }));

    // Improvement between previous & latest assessment
    let improvementMetrics = {
      hasComparison: false,
      latestScore: assessments[0]?.scorePercentage ?? null,
      previousScore: null,
      deltaFromPrevious: 0,
      deltaFromFirst: 0,
    };

    if (chronologicalAssessments.length >= 2) {
      const first = chronologicalAssessments[0];
      const previous = chronologicalAssessments[chronologicalAssessments.length - 2];
      const latest = chronologicalAssessments[chronologicalAssessments.length - 1];
      improvementMetrics = {
        hasComparison: true,
        latestScore: latest.scorePercentage,
        previousScore: previous.scorePercentage,
        firstScore: first.scorePercentage,
        deltaFromPrevious: latest.scorePercentage - previous.scorePercentage,
        deltaFromFirst: latest.scorePercentage - first.scorePercentage,
      };
    }

    // Topic proficiency comparison (latest vs average)
    const topicProficiency = topicAnalysis.map((t) => ({
      topic: t.topic,
      latestScore: t.latestScore,
      averageScore: t.averageScore,
      category: t.category,
      attempts: t.attempts,
    }));

    // Task breakdown (Completed vs In Progress vs Pending)
    const taskCounts = {
      Completed: tasks.filter((t) => t.status === 'Completed').length,
      'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
      Pending: tasks.filter((t) => t.status === 'Pending').length,
    };

    const taskBreakdown = [
      { name: 'Completed', value: taskCounts.Completed, color: '#16a34a' },
      { name: 'In Progress', value: taskCounts['In Progress'], color: '#2563eb' },
      { name: 'Pending', value: taskCounts.Pending, color: '#f59e0b' },
    ];

    // 7-day weekly learning activity
    const weeklyActivity = [];
    const dayMap = new Map();
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const item = {
        date: key,
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        assessments: 0,
        practice: 0,
        tasksCompleted: 0,
      };
      weeklyActivity.push(item);
      dayMap.set(key, item);
    }

    for (const a of assessments) {
      const key = new Date(a.createdAt).toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.get(key).assessments += 1;
    }
    for (const p of practiceSessions) {
      const key = new Date(p.createdAt).toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.get(key).practice += 1;
    }
    for (const t of tasks) {
      if (t.status === 'Completed') {
        const key = new Date(t.updatedAt || t.createdAt).toISOString().slice(0, 10);
        if (dayMap.has(key)) dayMap.get(key).tasksCompleted += 1;
      }
    }

    const totalPracticeSessions = practiceSessions.length;
    const avgPracticeScore =
      totalPracticeSessions > 0
        ? Math.round(
            practiceSessions.reduce((s, p) => s + p.scorePercentage, 0) /
              totalPracticeSessions
          )
        : 0;

    res.status(200).json({
      success: true,
      assessmentTrend,
      topicProficiency,
      weeklyActivity,
      taskBreakdown,
      taskCounts,
      improvementMetrics,
      practiceSummary: {
        totalPracticeSessions,
        averagePracticeScore: avgPracticeScore,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAnalyticsData };
