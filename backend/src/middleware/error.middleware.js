import { sendError } from '../utils/response.util.js';

export const errorHandler = (err, req, res, next) => {
  console.error(`[Error Handler] ${req.method} ${req.originalUrl}:`, err);

  // Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    return sendError(res, 400, `Invalid format for resource identifier: '${err.value}'`);
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return sendError(res, 400, 'Validation failed', messages);
  }

  // MongoDB Duplicate Key (E11000)
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    const fieldName = duplicateFields.join(', ') || 'field';
    
    // Specifically handle duplicate applications nicely
    if (fieldName.includes('job') && fieldName.includes('student')) {
      return sendError(res, 409, 'You have already submitted an application for this job opening.');
    }
    
    return sendError(res, 409, `A record with the specified ${fieldName} already exists.`);
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 401, 'Invalid authentication credentials.');
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, 401, 'Session has expired. Please log in again.');
  }

  // Multer Upload Errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 400, 'File upload exceeds the 5MB size limit.');
    }
    return sendError(res, 400, `Upload error: ${err.message}`);
  }

  // Default server error
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' && statusCode === 500
    ? 'An unexpected error occurred. Please try again later.'
    : err.message || 'Internal server error';

  return sendError(res, statusCode, message);
};
