const Joi = require('joi');

const PHONE_REGEX = /^(0|\+84)[3-9][0-9]{8}$/; 
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;

const register = {
  body: Joi.object({
    full_name: Joi.string().min(2).max(100).trim().required().messages({
      'string.min': 'Họ tên phải có ít nhất 2 ký tự',
      'string.max': 'Họ tên không được vượt quá 100 ký tự',
      'any.required': 'Họ tên là bắt buộc',
    }),
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Email không đúng định dạng',
      'any.required': 'Email là bắt buộc',
    }),
    phone: Joi.string().pattern(PHONE_REGEX).optional().allow('', null).messages({
      'string.pattern.base': 'Số điện thoại không đúng định dạng (VD: 0912345678)',
    }),
    password: Joi.string().pattern(PASSWORD_REGEX).required().messages({
      'string.pattern.base': 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số',
      'any.required': 'Mật khẩu là bắt buộc',
    }),
    confirm_password: Joi.string()
      .valid(Joi.ref('password'))
      .required()
      .messages({
        'any.only': 'Xác nhận mật khẩu không khớp',
        'any.required': 'Xác nhận mật khẩu là bắt buộc',
      }),
  }),
};

const verifyOtp = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Email không đúng định dạng',
      'any.required': 'Email là bắt buộc',
    }),
    otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
      'string.length': 'OTP phải có đúng 6 chữ số',
      'string.pattern.base': 'OTP chỉ bao gồm chữ số',
      'any.required': 'Mã OTP là bắt buộc',
    }),
  }),
};

const resendOtp = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Email không đúng định dạng',
      'any.required': 'Email là bắt buộc',
    }),
  }),
};

const login = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Email không đúng định dạng',
      'any.required': 'Email là bắt buộc',
    }),
    password: Joi.string().min(1).required().messages({
      'any.required': 'Mật khẩu là bắt buộc',
    }),
  }),
};

const refreshToken = {
  body: Joi.object({
    refreshToken: Joi.string().required().messages({
      'any.required': 'Refresh token là bắt buộc',
    }),
  }),
};

const forgotPassword = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Email không đúng định dạng',
      'any.required': 'Email là bắt buộc',
    }),
  }),
};

const resetPassword = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
      'any.required': 'Email là bắt buộc',
    }),
    otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
      'string.length': 'OTP phải có đúng 6 chữ số',
      'any.required': 'Mã OTP là bắt buộc',
    }),
    new_password: Joi.string().pattern(PASSWORD_REGEX).required().messages({
      'string.pattern.base': 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số',
      'any.required': 'Mật khẩu mới là bắt buộc',
    }),
    confirm_new_password: Joi.string()
      .valid(Joi.ref('new_password'))
      .required()
      .messages({
        'any.only': 'Xác nhận mật khẩu không khớp',
        'any.required': 'Xác nhận mật khẩu là bắt buộc',
      }),
  }),
};

const changePassword = {
  body: Joi.object({
    current_password: Joi.string().min(1).required().messages({
      'any.required': 'Mật khẩu hiện tại là bắt buộc',
    }),
    new_password: Joi.string().pattern(PASSWORD_REGEX).required().messages({
      'string.pattern.base': 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số',
      'any.required': 'Mật khẩu mới là bắt buộc',
    }),
    confirm_new_password: Joi.string()
      .valid(Joi.ref('new_password'))
      .required()
      .messages({
        'any.only': 'Xác nhận mật khẩu không khớp',
        'any.required': 'Xác nhận mật khẩu là bắt buộc',
      }),
  }),
};

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
};
