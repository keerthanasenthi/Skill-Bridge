const User = require('../models/User');
const Assessment = require('../models/Assessment');
const LearningTask = require('../models/LearningTask');
const PracticeSession = require('../models/PracticeSession');
const ApiError = require('../utils/ApiError');

// GET /api/profile
const getProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [user, assessmentCount, practiceCount, completedTaskCount] = await Promise.all([
      User.findById(userId).select('-password').lean(),
      Assessment.countDocuments({ user: userId }),
      PracticeSession.countDocuments({ user: userId }),
      LearningTask.countDocuments({ user: userId, status: 'Completed' }),
    ]);

    if (!user) {
      return next(new ApiError(404, 'User profile not found.'));
    }

    res.status(200).json({
      success: true,
      user,
      stats: {
        assessmentCount,
        practiceCount,
        completedTaskCount,
      },
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, targetRole, college, graduationYear, bio } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return next(new ApiError(404, 'User profile not found.'));
    }

    if (name !== undefined) user.name = name;
    if (targetRole !== undefined) user.targetRole = targetRole;
    if (college !== undefined) user.college = college;
    if (graduationYear !== undefined) {
      user.graduationYear = graduationYear === '' || graduationYear === null ? null : Number(graduationYear);
    }
    if (bio !== undefined) user.bio = bio;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        targetRole: user.targetRole,
        college: user.college,
        graduationYear: user.graduationYear,
        bio: user.bio,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
