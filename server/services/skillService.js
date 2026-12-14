const Assessment = require('../models/Assessment');
const { ROLE_CONFIG } = require('../config/rolesConfig');
const {
  categorizeScore,
  getTopicRecommendation,
  calculateWeightedReadiness,
} = require('../utils/skillHelpers');

/**
 * Extracts the latest and average score per topic across a user's
 * completed assessments. Assessments are ordered newest-first so the first
 * encountered score for a topic is the user's most recent benchmark.
 */
async function getUserTopicPerformance(userId) {
  const assessments = await Assessment.find({ user: userId })
    .sort({ createdAt: -1 })
    .select('role scorePercentage topicBreakdown createdAt')
    .lean();

  const latestTopicScores = new Map();
  const topicAccumulator = new Map();

  for (const assessment of assessments) {
    for (const tb of assessment.topicBreakdown || []) {
      if (!latestTopicScores.has(tb.topic)) {
        latestTopicScores.set(tb.topic, {
          topic: tb.topic,
          scorePercentage: tb.scorePercentage,
          category: tb.category,
          assessedAt: assessment.createdAt,
        });
      }

      const acc = topicAccumulator.get(tb.topic) || {
        totalScore: 0,
        attempts: 0,
      };
      acc.totalScore += tb.scorePercentage;
      acc.attempts += 1;
      topicAccumulator.set(tb.topic, acc);
    }
  }

  const topicAnalysis = Array.from(latestTopicScores.entries()).map(
    ([topic, latest]) => {
      const acc = topicAccumulator.get(topic);
      const averageScore = Math.round(acc.totalScore / acc.attempts);
      const category = categorizeScore(latest.scorePercentage);

      return {
        topic,
        latestScore: latest.scorePercentage,
        averageScore,
        attempts: acc.attempts,
        category,
        assessedAt: latest.assessedAt,
        recommendation: getTopicRecommendation(topic, category),
      };
    }
  );

  // Sort weakest first so improvement priorities surface at the top
  topicAnalysis.sort((a, b) => a.latestScore - b.latestScore);

  return {
    assessments,
    latestTopicScores,
    topicAnalysis,
  };
}

/**
 * Computes job readiness for a given role and optional custom weight map.
 */
async function getUserReadiness(userId, role, customWeights = null) {
  const roleInfo = ROLE_CONFIG[role] || ROLE_CONFIG['Full Stack Developer'];
  const effectiveRole = ROLE_CONFIG[role] ? role : 'Full Stack Developer';

  const weightsToUse =
    customWeights && Object.keys(customWeights).length > 0
      ? customWeights
      : roleInfo.defaultWeights;

  const { latestTopicScores } = await getUserTopicPerformance(userId);
  const readiness = calculateWeightedReadiness(latestTopicScores, weightsToUse);

  return {
    role: effectiveRole,
    roleDescription: roleInfo.description,
    defaultWeights: roleInfo.defaultWeights,
    appliedWeights: weightsToUse,
    disclaimer:
      'Estimated preparation score based on your latest SkillBridge assessment results and role skill weights. This is a self-assessment benchmark, not a real employer hiring prediction.',
    ...readiness,
  };
}

module.exports = {
  getUserTopicPerformance,
  getUserReadiness,
};
