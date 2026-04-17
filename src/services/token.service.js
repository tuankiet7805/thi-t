const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../utils/ApiError');

const { accessSecret, refreshSecret, accessExpiresIn, refreshExpiresIn } = config.jwt;

const generateAccessToken = (payload) => {
  return jwt.sign(
    { id: payload.id, email: payload.email, role: payload.role },
    accessSecret,
    { expiresIn: accessExpiresIn }
  );
};

const generateRefreshToken = (payload) => {
  return jwt.sign(
    { id: payload.id, email: payload.email, role: payload.role },
    refreshSecret,
    { expiresIn: refreshExpiresIn }
  );
};

const generateTokenPair = (payload) => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, accessSecret);
  } catch (err) {

    if (err.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Access token đã hết hạn');
    }
    throw ApiError.unauthorized('Access token không hợp lệ');
  }
};

const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, refreshSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
    }
    throw ApiError.unauthorized('Refresh token không hợp lệ');
  }
};

const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
};
