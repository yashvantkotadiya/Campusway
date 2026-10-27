/**
 * Standardized API Response Helpers
 */

export const sendSuccess = (res, statusCode = 200, message = 'Success', data = null, meta = null) => {
  const payload = {
    success: true,
    message,
    ...(data !== null && { data }),
    ...(meta !== null && { meta })
  };
  return res.status(statusCode).json(payload);
};

export const sendError = (res, statusCode = 500, message = 'Internal server error', errors = null) => {
  const payload = {
    success: false,
    message,
    ...(errors !== null && { errors })
  };
  return res.status(statusCode).json(payload);
};
