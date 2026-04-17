const { StatusCodes } = require('http-status-codes');
const { ValidationError, UniqueConstraintError, DatabaseError } = require('sequelize');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { logger } = require('../utils/logger');

const normalizeError = (err) => {

  if (err instanceof ApiError) {
    return err;
  }


  if (err instanceof ValidationError) {
    const messages = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return new ApiError(
      StatusCodes.BAD_REQUEST,
      'Dữ liệu không hợp lệ',
      true,
      err.stack
    );
  }


  if (err instanceof UniqueConstraintError) {
    const fields = err.errors.map((e) => e.path).join(', ');
    return new ApiError(
      StatusCodes.CONFLICT,
      `Dữ liệu đã tồn tại: ${fields}`,
      true,
      err.stack
    );
  }


  if (err instanceof DatabaseError) {
    return new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      'Lỗi cơ sở dữ liệu',
      false,
      err.stack
    );
  }


  if (err.name === 'TokenExpiredError') {
    return new ApiError(StatusCodes.UNAUTHORIZED, 'Token đã hết hạn, vui lòng đăng nhập lại');
  }


  if (err.name === 'JsonWebTokenError') {
    return new ApiError(StatusCodes.UNAUTHORIZED, 'Token không hợp lệ');
  }


  if (err.name === 'NotBeforeError') {
    return new ApiError(StatusCodes.UNAUTHORIZED, 'Token chưa có hiệu lực');
  }


  if (err.code === 'LIMIT_FILE_SIZE') {
    return new ApiError(StatusCodes.BAD_REQUEST, 'File upload vượt quá kích thước cho phép');
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return new ApiError(StatusCodes.BAD_REQUEST, 'Loại file không được phép upload');
  }


  return new ApiError(
    StatusCodes.INTERNAL_SERVER_ERROR,
    'Đã xảy ra lỗi hệ thống',
    false,
    err.stack
  );
};

const errorHandler = (err, req, res, next) => {

  const apiError = normalizeError(err);


  const logData = {
    statusCode: apiError.statusCode,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: req.user?.id || null,
    userAgent: req.get('User-Agent'),
  };

  if (apiError.statusCode >= 500) {

    logger.error(`[${apiError.statusCode}] ${apiError.message}`, {
      ...logData,
      stack: err.stack,
    });
  } else if (apiError.statusCode >= 400) {

    logger.warn(`[${apiError.statusCode}] ${apiError.message}`, logData);
  }



  const message =
    !apiError.isOperational && process.env.NODE_ENV === 'production'
      ? 'Đã xảy ra lỗi hệ thống, vui lòng thử lại sau'
      : apiError.message;

  return ApiResponse.error(res, apiError.statusCode, message);
};

const notFoundHandler = (req, res, next) => {
  next(
    new ApiError(
      StatusCodes.NOT_FOUND,
      `Không tìm thấy route: ${req.method} ${req.originalUrl}`
    )
  );
};

module.exports = { errorHandler, notFoundHandler };
