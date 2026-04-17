const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { logger } = require('../utils/logger');
const config = require('../config');

const OTP_LENGTH = config.otp.length;       
const OTP_EXPIRES_MINUTES = config.otp.expiresMinutes; 
const MAX_ATTEMPTS = 5;                     
const RESEND_COOLDOWN_SECONDS = 60;         

const generateOtpCode = () => {
  const max = Math.pow(10, OTP_LENGTH);
  const min = Math.pow(10, OTP_LENGTH - 1);

  const otp = crypto.randomInt(min, max);
  return String(otp);
};

const hashOtp = async (otpCode) => {
  const salt = await bcrypt.genSalt(8);
  return bcrypt.hash(otpCode, salt);
};

const getOtpExpiresAt = () => {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRES_MINUTES);
  return expiresAt;
};

const getResendCooldownSeconds = (createdAt) => {
  const elapsedSeconds = Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000);
  const remaining = RESEND_COOLDOWN_SECONDS - elapsedSeconds;
  return remaining > 0 ? remaining : 0;
};

const sendOtpEmail = async (email, otpCode, type = 'register') => {
  const templates = {
    register: {
      subject: '[AIShop] Xác thực đăng ký tài khoản',
      body: `Mã xác thực đăng ký của bạn là: ${otpCode}. Có hiệu lực trong ${OTP_EXPIRES_MINUTES} phút.`,
    },
    forgot_password: {
      subject: '[AIShop] Đặt lại mật khẩu',
      body: `Mã xác thực đặt lại mật khẩu của bạn là: ${otpCode}. Có hiệu lực trong ${OTP_EXPIRES_MINUTES} phút.`,
    },
  };

  const template = templates[type] || templates.register;


  logger.info('📧 [OTP EMAIL SIMULATION] ========================');
  logger.info(`📧 To      : ${email}`);
  logger.info(`📧 Subject : ${template.subject}`);
  logger.info(`📧 Body    : ${template.body}`);
  logger.info(`📧 OTP CODE: ${otpCode}  ← Dùng mã này để test`);
  logger.info('📧 =============================================');





  return true;
};

module.exports = {
  generateOtpCode,
  hashOtp,
  getOtpExpiresAt,
  getResendCooldownSeconds,
  sendOtpEmail,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_SECONDS,
};
