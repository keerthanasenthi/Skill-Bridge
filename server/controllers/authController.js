const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Signs a JWT and sets it inside an HttpOnly cookie so sensitive tokens
 * are never stored in browser localStorage.
 */
function sendTokenResponse(user, statusCode, res, message) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  const userPayload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    targetRole: user.targetRole,
    college: user.college,
    graduationYear: user.graduationYear,
    bio: user.bio,
    createdAt: user.createdAt,
  };

  res.status(statusCode).cookie('token', token, cookieOptions).json({
    success: true,
    message,
    token,
    user: userPayload,
  });
}

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, targetRole } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return next(new ApiError(409, 'An account with this email already exists.'));
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      ...(targetRole ? { targetRole } : {}),
    });

    sendTokenResponse(user, 201, res, 'Account registered successfully.');
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    sendTokenResponse(user, 200, res, 'Logged in successfully.');
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = async (req, res) => {
  res
    .status(200)
    .cookie('token', '', {
      httpOnly: true,
      sameSite: 'lax',
      expires: new Date(0),
    })
    .json({
      success: true,
      message: 'Logged out successfully.',
    });
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe,
};
