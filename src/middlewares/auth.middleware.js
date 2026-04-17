const { User } = require('../models');
const tokenService = require('../services/token.service');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('./asyncHandler');

const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7); 
  }
  return null;
};

const protect = asyncHandler(async (req, res, next) => {

  const token = extractBearerToken(req);

  if (!token) {
    throw ApiError.unauthorized('Bạn chưa đăng nhập. Vui lòng đăng nhập để tiếp tục');
  }


  const decoded = tokenService.verifyAccessToken(token);




  const user = await User.findOne({
    where: { id: decoded.id, is_active: true },
    attributes: { exclude: ['password_hash'] }, 
  });

  if (!user) {
    throw ApiError.unauthorized('Tài khoản không tồn tại hoặc đã bị khóa');
  }


  req.user = user;
  next();
});

const authorize = (...roles) => {
  return (req, res, next) => {

    if (!req.user) {
      return next(ApiError.unauthorized('Chưa xác thực người dùng'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Quyền truy cập bị từ chối. Yêu cầu role: ${roles.join(' hoặc ')}`
        )
      );
    }

    next();
  };
};

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = tokenService.verifyAccessToken(token);
    const user = await User.findOne({
      where: { id: decoded.id, is_active: true },
      attributes: { exclude: ['password_hash'] },
    });
    req.user = user || null;
  } catch {

    req.user = null;
  }

  next();
});

module.exports = { protect, authorize, optionalAuth };
