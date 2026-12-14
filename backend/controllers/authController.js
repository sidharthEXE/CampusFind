const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const {
  UNIVERSITY_EMAIL_ERROR,
  normalizeEmail,
  isValidEmail,
  isUniversityEmail,
  isNonEmptyString,
} = require('../utils/validators');

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

const AuthController = {
  async register(req, res, next) {
    try {
      const { name, email, password, confirmPassword } = req.body;

      const normalizedEmail = normalizeEmail(email);

      if (!isNonEmptyString(name, 2, 100)) {
        return next(new AppError('Full name must be between 2 and 100 characters.', 400));
      }
      if (!isUniversityEmail(normalizedEmail)) {
        return next(new AppError(UNIVERSITY_EMAIL_ERROR, 400));
      }
      if (typeof password !== 'string' || password.length < 6) {
        return next(new AppError('Password must be at least 6 characters long.', 400));
      }
      if (confirmPassword !== undefined && password !== confirmPassword) {
        return next(new AppError('Passwords do not match.', 400));
      }

      const existing = await UserModel.findByEmail(normalizedEmail);
      if (existing) {
        return next(new AppError('An account with this email address already exists.', 409));
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await UserModel.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'student',
      });

      const token = signToken(user);

      res.status(201).json({
        success: true,
        message: 'Registration successful.',
        data: { token, user },
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const normalizedEmail = normalizeEmail(email);
      if (!isValidEmail(normalizedEmail) || typeof password !== 'string' || !password) {
        return next(new AppError('Email and password are required.', 400));
      }

      const userWithHash = await UserModel.findByEmail(normalizedEmail);
      if (!userWithHash) {
        return next(new AppError('Invalid email or password.', 401));
      }

      if (userWithHash.role === 'student' && !isUniversityEmail(normalizedEmail)) {
        return next(new AppError(UNIVERSITY_EMAIL_ERROR, 403));
      }

      const isMatch = await bcrypt.compare(password, userWithHash.password_hash);
      if (!isMatch) {
        return next(new AppError('Invalid email or password.', 401));
      }

      const user = {
        user_id: userWithHash.user_id,
        name: userWithHash.name,
        email: userWithHash.email,
        role: userWithHash.role,
        created_at: userWithHash.created_at,
      };

      const token = signToken(user);

      res.json({
        success: true,
        message: 'Login successful.',
        data: { token, user },
      });
    } catch (err) {
      next(err);
    }
  },

  async getMe(req, res) {
    res.json({
      success: true,
      data: { user: req.user },
    });
  },

  async updateProfile(req, res, next) {
    try {
      const { name, email, currentPassword, newPassword } = req.body;

      const normalizedEmail = normalizeEmail(email);

      if (!isNonEmptyString(name, 2, 100)) {
        return next(new AppError('Full name must be between 2 and 100 characters.', 400));
      }
      if (req.user.role === 'student') {
        if (!isUniversityEmail(normalizedEmail)) {
          return next(new AppError(UNIVERSITY_EMAIL_ERROR, 400));
        }
      } else if (!isValidEmail(normalizedEmail)) {
        return next(new AppError('Please provide a valid email address.', 400));
      }

      if (normalizedEmail !== req.user.email) {
        const existing = await UserModel.findByEmail(normalizedEmail);
        if (existing && existing.user_id !== req.user.user_id) {
          return next(new AppError('This email address is already in use.', 409));
        }
      }

      if (newPassword) {
        if (typeof newPassword !== 'string' || newPassword.length < 6) {
          return next(new AppError('New password must be at least 6 characters long.', 400));
        }
        if (!currentPassword) {
          return next(new AppError('Current password is required to set a new password.', 400));
        }
        const userWithHash = await UserModel.findByEmail(req.user.email);
        const isMatch = await bcrypt.compare(currentPassword, userWithHash.password_hash);
        if (!isMatch) {
          return next(new AppError('Current password is incorrect.', 401));
        }
        const newHash = await bcrypt.hash(newPassword, 10);
        await UserModel.updatePassword(req.user.user_id, newHash);
      }

      const updatedUser = await UserModel.updateProfile(req.user.user_id, {
        name: name.trim(),
        email: normalizedEmail,
      });

      res.json({
        success: true,
        message: 'Profile updated successfully.',
        data: { user: updatedUser },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AuthController;
