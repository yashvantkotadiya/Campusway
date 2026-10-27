import { verifyToken } from '../utils/token.util.js';
import { User } from '../models/User.js';
import { sendError } from '../utils/response.util.js';

export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return sendError(res, 401, 'Access denied. No authentication token provided.');
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Authentication token expired. Please sign in again.');
      }
      return sendError(res, 401, 'Invalid authentication token.');
    }

    const user = await User.findById(decoded.id).select('+password');
    if (!user) {
      return sendError(res, 401, 'User account associated with this token no longer exists.');
    }

    if (!user.isActive) {
      return sendError(res, 403, 'Your account has been deactivated. Please contact the administrator.');
    }

    // Attach user payload (without password) to req.user with both id and _id
    const userJson = user.toJSON();
    userJson.id = user._id.toString();
    req.user = userJson;
    next();
  } catch (error) {
    console.error(`[Auth Middleware Error]: ${error.message}`);
    return sendError(res, 500, 'Authentication check failed.');
  }
};

export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access forbidden: requires one of the following roles: [${allowedRoles.join(', ')}]. Your role is '${req.user.role}'.`
      );
    }

    next();
  };
};
