const { getUserTopicPerformance, getUserReadiness } = require('../services/skillService');
const { ROLE_CONFIG } = require('../config/rolesConfig');
const ApiError = require('../utils/ApiError');

// GET /api/skills/analysis
const getSkillAnalysis = async (req, res, next) => {
  try {
    const { assessments, topicAnalysis } = await getUserTopicPerformance(req.user._id);

    const summary = {
      strongCount: topicAnalysis.filter((t) => t.category === 'Strong').length,
      goodCount: topicAnalysis.filter((t) => t.category === 'Good').length,
      needsImprovementCount: topicAnalysis.filter((t) => t.category === 'Needs Improvement').length,
      weakCount: topicAnalysis.filter((t) => t.category === 'Weak').length,
      totalTopicsAssessed: topicAnalysis.length,
      totalAssessments: assessments.length,
    };

    res.status(200).json({
      success: true,
      summary,
      skills: topicAnalysis,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/skills/readiness
const getJobReadiness = async (req, res, next) => {
  try {
    const requestedRole = req.query.role || req.user.targetRole || 'Full Stack Developer';

    if (!ROLE_CONFIG[requestedRole]) {
      return next(new ApiError(400, `Unsupported career role: ${requestedRole}`));
    }

    let customWeights = null;
    if (req.query.weights) {
      try {
        const parsed = JSON.parse(req.query.weights);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          customWeights = {};
          for (const [k, v] of Object.entries(parsed)) {
            const num = Number(v);
            if (!Number.isNaN(num) && num >= 0 && num <= 100) {
              customWeights[k] = num;
            }
          }
        }
      } catch {
        return next(new ApiError(400, 'Invalid weights query parameter JSON.'));
      }
    }

    const readiness = await getUserReadiness(req.user._id, requestedRole, customWeights);

    res.status(200).json({
      success: true,
      ...readiness,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSkillAnalysis,
  getJobReadiness,
};
