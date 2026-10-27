import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { ROLES, AUDIT_ACTIONS } from '../config/constants.js';
import { generateToken } from '../utils/token.util.js';
import { sendSuccess, sendError } from '../utils/response.util.js';
import { recordAuditLog } from '../utils/audit.util.js';

export const register = async (req, res, next) => {
  try {
    const { email, password, role, fullName, companyName, university } = req.body;

    // Security Check: Public registration cannot create admin accounts
    if (role === ROLES.ADMIN) {
      return sendError(res, 403, 'Administrator accounts cannot be registered publicly.');
    }

    if (!email || !password || !fullName) {
      return sendError(res, 400, 'Please provide email, password, and full name.');
    }

    if (password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters long.');
    }

    const assignedRole = role === ROLES.RECRUITER ? ROLES.RECRUITER : ROLES.STUDENT;

    // Check existing email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return sendError(res, 409, 'An account with this email address already exists.');
    }

    // Create User
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      role: assignedRole,
      lastLogin: new Date()
    });

    let profile = null;

    // Create corresponding profile
    if (assignedRole === ROLES.STUDENT) {
      profile = await StudentProfile.create({
        user: user._id,
        fullName: fullName.trim(),
        university: university ? university.trim() : 'University',
        skills: []
      });
    } else if (assignedRole === ROLES.RECRUITER) {
      profile = await RecruiterProfile.create({
        user: user._id,
        fullName: fullName.trim(),
        companyName: companyName ? companyName.trim() : 'Company',
        isVerified: true
      });
    }

    const token = generateToken({ id: user._id, role: user.role });

    await recordAuditLog({
      req,
      user,
      action: AUDIT_ACTIONS.USER_REGISTER,
      entityType: 'User',
      entityId: user._id,
      details: { role: user.role }
    });

    return sendSuccess(res, 201, 'Registration successful', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      },
      profile,
      token
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Please provide both email and password.');
    }

    // Explicitly query for password hash
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // Generic error message to prevent user enumeration
    if (!user) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    if (!user.isActive) {
      return sendError(res, 403, 'Your account has been deactivated. Please contact the administrator.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Fetch user profile
    let profile = null;
    if (user.role === ROLES.STUDENT) {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === ROLES.RECRUITER) {
      profile = await RecruiterProfile.findOne({ user: user._id });
    }

    const token = generateToken({ id: user._id, role: user.role });

    await recordAuditLog({
      req,
      user,
      action: AUDIT_ACTIONS.USER_LOGIN,
      entityType: 'User',
      entityId: user._id
    });

    return sendSuccess(res, 200, 'Login successful', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      },
      profile,
      token
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return sendError(res, 404, 'User not found.');
    }

    let profile = null;
    if (user.role === ROLES.STUDENT) {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === ROLES.RECRUITER) {
      profile = await RecruiterProfile.findOne({ user: user._id });
    }

    return sendSuccess(res, 200, 'Current user retrieved', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        lastLogin: user.lastLogin
      },
      profile
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return sendError(res, 400, 'Please provide both current and new passwords.');
    }

    if (newPassword.length < 6) {
      return sendError(res, 400, 'New password must be at least 6 characters long.');
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return sendError(res, 400, 'Current password is incorrect.');
    }

    user.password = newPassword;
    await user.save();

    return sendSuccess(res, 200, 'Password updated successfully.');
  } catch (error) {
    next(error);
  }
};
