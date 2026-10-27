import jwt from 'jsonwebtoken';

export const generateToken = (payload) => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_campusway_dev_change_in_production_32char';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(payload, secret, { expiresIn });
};

export const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_campusway_dev_change_in_production_32char';
  return jwt.verify(token, secret);
};
