const Assessment = require('../models/Assessment');
const LearningTask = require('../models/LearningTask');
const PracticeSession = require('../models/PracticeSession');
const { getUserTopicPerformance, getUserReadiness } = require('../services/skillService');

// GET /api/dashboard
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const targetRole = req.user.targetRole || 'Full Stack Developer';

    const [
      { assessments, topicAnalysis },
      readiness,
      tasks,
      practiceSessions,
    ] = await Promise.all([
      getUserTopicPerformance(userId),
      getUserReadiness(userId, targetRole),
      LearningTask.find({ user: userId }).sort({ dueDate: 1, createdAt: -1 }).lean(),
      PracticeSession.find({ user: userId })
        .sort({ createdAt: -1 })
        .select('topic scorePercentage createdAt')
        .lean(),
    ]);

    const totalAssessments = assessments.length;
    const averageScore =
      totalAssessments > 0
        ? Math.round(
            assessments.reduce((sum, a) => sum + a.scorePercentage, 0) / totalAssessments
          )
        : 0;

    const tasksCompleted = tasks.filter((t) => t.status === 'Completed').length;
    const totalTasks = tasks.length;

    const recentAssessments = assessments.slice(0, 5).map((a) => ({
      _id: a._id,
      role: a.role,
      scorePercentage: a.scorePercentage,
      topicCount: (a.topicBreakdown || []).length,
      createdAt: a.createdAt,
    }));

    const recommendedImprovements = topicAnalysis
      .filter((t) => t.category === 'Weak' || t.category === 'Needs Improvement')
      .slice(0, 4);

    // Order upcoming tasks: High priority first, then earliest due date
    const priorityRank = { High: 1, Medium: 2, Low: 3 };
    const upcomingTasks = tasks
      .filter((t) => t.status !== 'Completed')
      .sort((a, b) => (priorityRank[a.priority] || 3) - (priorityRank[b.priority] || 3))
      .slice(0, 5);

    // Build 7-day weekly learning progress chart from real MongoDB records
    const days = [];
    const dayMap = new Map();
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const entry = {
        date: key,
        day: label,
        assessments: 0,
        practiceSessions: 0,
        tasksCompleted: 0,
        totalActivities: 0,
      };
      days.push(entry);
      dayMap.set(key, entry);
    }

    for (const a of assessments) {
      const key = new Date(a.createdAt).toISOString().slice(0, 10);
      if (dayMap.has(key)) {
        const entry = dayMap.get(key);
        entry.assessments += 1;
        entry.totalActivities += 1;
      }
    }

    for (const p of practiceSessions) {
      const key = new Date(p.createdAt).toISOString().slice(0, 10);
      if (dayMap.has(key)) {
        const entry = dayMap.get(key);
        entry.practiceSessions += 1;
        entry.totalActivities += 1;
      }
    }

    for (const t of tasks) {
      if (t.status === 'Completed') {
        const key = new Date(t.updatedAt || t.createdAt).toISOString().slice(0, 10);
        if (dayMap.has(key)) {
          const entry = dayMap.get(key);
          entry.tasksCompleted += 1;
          entry.totalActivities += 1;
        }
      }
    }

    res.status(200).json({
      success: true,
      summary: {
        totalAssessments,
        averageScore,
        jobReadinessPercentage: readiness.readinessPercentage,
        tasksCompleted,
        totalTasks,
        targetRole,
      },
      recentAssessments,
      skillOverview: topicAnalysis,
      weeklyProgress: days,
      recommendedImprovements,
      upcomingTasks,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardData };
