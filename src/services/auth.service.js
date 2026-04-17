const bcrypt = require('bcryptjs');
const { User, RegistrationOtp } = require('../models');
const otpService = require('./otp.service');
const tokenService = require('./token.service');
const ApiError = require('../utils/ApiError');
const { logger } = require('../utils/logger');

const register = async ({ full_name, email, phone, password }) => {
  const normalizedEmail = email.toLowerCase().trim();


  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw ApiError.conflict('Email này đã được đăng ký');
  }


  if (phone) {
    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) {
      throw ApiError.conflict('Số điện thoại này đã được đăng ký');
    }
  }


  const existingOtp = await RegistrationOtp.findAnyPending(normalizedEmail, 'register');
  if (existingOtp) {
    const cooldown = otpService.getResendCooldownSeconds(existingOtp.created_at);
    if (cooldown > 0) {
      throw ApiError.tooManyRequests(
        `Vui lòng chờ ${cooldown} giây trước khi yêu cầu OTP mới`
      );
    }
  }


  const salt = await bcrypt.genSalt(12);
  const password_hash = await bcrypt.hash(password, salt);


  const otpCode = otpService.generateOtpCode();
  const otp_hash = await otpService.hashOtp(otpCode);
  const expires_at = otpService.getOtpExpiresAt();


  await RegistrationOtp.invalidateAll(normalizedEmail, 'register');


  await RegistrationOtp.create({
    email: normalizedEmail,
    full_name,
    phone: phone || null,
    password_hash,
    otp_hash,
    otp_type: 'register',
    expires_at,
  });


  await otpService.sendOtpEmail(normalizedEmail, otpCode, 'register');

  logger.info(`[Auth] OTP register sent to: ${normalizedEmail}`);

  return {
    message: `Mã OTP đã được gửi đến ${normalizedEmail}. Vui lòng kiểm tra email.`,
    email: normalizedEmail,
    expiresInMinutes: otpService.getOtpExpiresAt().getMinutes(), 
  };
};

const verifyOtp = async ({ email, otp_code }) => {
  const normalizedEmail = email.toLowerCase().trim();


  const otpRecord = await RegistrationOtp.findLatestPending(normalizedEmail, 'register');

  if (!otpRecord) {
    throw ApiError.badRequest('Không tìm thấy yêu cầu đăng ký hoặc OTP đã hết hạn');
  }


  if (otpRecord.attempts >= otpService.MAX_ATTEMPTS) {
    throw ApiError.tooManyRequests('Quá số lần thử, OTP đã bị khóa. Vui lòng đăng ký lại');
  }


  const isOtpValid = await otpRecord.verifyOtp(otp_code);
  if (!isOtpValid) {

    otpRecord.attempts += 1;
    await otpRecord.save();

    const remaining = otpService.MAX_ATTEMPTS - otpRecord.attempts;
    throw ApiError.badRequest(
      remaining > 0
        ? `Mã OTP không đúng. Còn ${remaining} lần thử`
        : 'Mã OTP không đúng. OTP đã bị khóa, vui lòng đăng ký lại'
    );
  }


  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw ApiError.conflict('Email đã được đăng ký bởi người khác');
  }


  const newUser = await User.create({
    full_name: otpRecord.full_name,
    email: normalizedEmail,
    phone: otpRecord.phone,
    password_hash: otpRecord.password_hash, 
    role: 'customer',
    is_active: true,
    is_email_verified: true, 
  });


  otpRecord.is_used = true;
  otpRecord.used_at = new Date();
  await otpRecord.save();


  const tokens = tokenService.generateTokenPair({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
  });

  logger.info(`[Auth] New user registered: ${normalizedEmail} (id=${newUser.id})`);

  return {
    message: 'Đăng ký thành công! Chào mừng bạn đến với AIShop.',
    user: newUser.toSafeJSON(),
    tokens,
  };
};

const resendRegisterOtp = async ({ email }) => {
  const normalizedEmail = email.toLowerCase().trim();


  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw ApiError.conflict('Email này đã được đăng ký thành công');
  }


  const existingOtp = await RegistrationOtp.findAnyPending(normalizedEmail, 'register');
  if (!existingOtp) {
    throw ApiError.badRequest('Không tìm thấy yêu cầu đăng ký. Vui lòng đăng ký lại');
  }


  const cooldown = otpService.getResendCooldownSeconds(existingOtp.created_at);
  if (cooldown > 0) {
    throw ApiError.tooManyRequests(`Vui lòng chờ ${cooldown} giây trước khi gửi lại`);
  }


  const otpCode = otpService.generateOtpCode();
  const otp_hash = await otpService.hashOtp(otpCode);
  const expires_at = otpService.getOtpExpiresAt();


  await RegistrationOtp.invalidateAll(normalizedEmail, 'register');
  await RegistrationOtp.create({
    email: normalizedEmail,
    full_name: existingOtp.full_name,
    phone: existingOtp.phone,
    password_hash: existingOtp.password_hash,
    otp_hash,
    otp_type: 'register',
    expires_at,
  });

  await otpService.sendOtpEmail(normalizedEmail, otpCode, 'register');

  return { message: 'OTP mới đã được gửi đến email của bạn' };
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();


  const user = await User.findOne({ where: { email: normalizedEmail } });

  if (!user) {

    throw ApiError.unauthorized('Email hoặc mật khẩu không đúng');
  }


  if (!user.is_active) {
    throw ApiError.forbidden('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ');
  }


  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Email hoặc mật khẩu không đúng');
  }


  const tokens = tokenService.generateTokenPair({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  logger.info(`[Auth] User logged in: ${normalizedEmail} (id=${user.id})`);

  return {
    message: 'Đăng nhập thành công',
    user: user.toSafeJSON(),
    tokens,
  };
};

const refreshToken = async ({ refreshToken: token }) => {
  if (!token) {
    throw ApiError.badRequest('Refresh token là bắt buộc');
  }


  const decoded = tokenService.verifyRefreshToken(token);


  const user = await User.findOne({
    where: { id: decoded.id, is_active: true },
    attributes: ['id', 'email', 'role', 'is_active'],
  });

  if (!user) {
    throw ApiError.unauthorized('Tài khoản không tồn tại hoặc đã bị khóa');
  }


  const accessToken = tokenService.generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    message: 'Token đã được làm mới',
    accessToken,
  };
};

const forgotPassword = async ({ email }) => {
  const normalizedEmail = email.toLowerCase().trim();


  const user = await User.findOne({ where: { email: normalizedEmail, is_active: true } });

  if (!user) {

    return {
      message: 'Nếu email tồn tại trong hệ thống, bạn sẽ nhận được OTP trong giây lát',
    };
  }


  const existingOtp = await RegistrationOtp.findAnyPending(normalizedEmail, 'forgot_password');
  if (existingOtp) {
    const cooldown = otpService.getResendCooldownSeconds(existingOtp.created_at);
    if (cooldown > 0) {
      throw ApiError.tooManyRequests(`Vui lòng chờ ${cooldown} giây trước khi yêu cầu OTP mới`);
    }
  }


  const otpCode = otpService.generateOtpCode();
  const otp_hash = await otpService.hashOtp(otpCode);
  const expires_at = otpService.getOtpExpiresAt();

  await RegistrationOtp.invalidateAll(normalizedEmail, 'forgot_password');
  await RegistrationOtp.create({
    email: normalizedEmail,
    otp_hash,
    otp_type: 'forgot_password',
    expires_at,

  });

  await otpService.sendOtpEmail(normalizedEmail, otpCode, 'forgot_password');

  logger.info(`[Auth] Forgot password OTP sent to: ${normalizedEmail}`);

  return {
    message: 'Nếu email tồn tại trong hệ thống, bạn sẽ nhận được OTP trong giây lát',
  };
};

const resetPassword = async ({ email, otp_code, new_password }) => {
  const normalizedEmail = email.toLowerCase().trim();


  const otpRecord = await RegistrationOtp.findLatestPending(normalizedEmail, 'forgot_password');

  if (!otpRecord) {
    throw ApiError.badRequest('Không tìm thấy yêu cầu đặt lại mật khẩu hoặc OTP đã hết hạn');
  }


  if (otpRecord.attempts >= otpService.MAX_ATTEMPTS) {
    throw ApiError.tooManyRequests(
      'Quá số lần thử. Vui lòng yêu cầu OTP mới'
    );
  }


  const isOtpValid = await otpRecord.verifyOtp(otp_code);
  if (!isOtpValid) {
    otpRecord.attempts += 1;
    await otpRecord.save();

    const remaining = otpService.MAX_ATTEMPTS - otpRecord.attempts;
    throw ApiError.badRequest(
      remaining > 0
        ? `Mã OTP không đúng. Còn ${remaining} lần thử`
        : 'OTP đã bị khóa. Vui lòng yêu cầu OTP mới'
    );
  }


  const user = await User.findOne({ where: { email: normalizedEmail, is_active: true } });
  if (!user) {
    throw ApiError.notFound('Tài khoản không tồn tại');
  }


  const salt = await bcrypt.genSalt(12);
  user.password_hash = await bcrypt.hash(new_password, salt);
  await user.save();


  otpRecord.is_used = true;
  otpRecord.used_at = new Date();
  await otpRecord.save();

  logger.info(`[Auth] Password reset for: ${normalizedEmail}`);

  return { message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại' };
};

const getMe = async (userId) => {
  const user = await User.findOne({
    where: { id: userId, is_active: true },
    attributes: { exclude: ['password_hash'] }, 
  });

  if (!user) {
    throw ApiError.notFound('Tài khoản không tồn tại');
  }

  return user;
};

const changePassword = async (userId, { current_password, new_password }) => {
  const user = await User.findOne({ where: { id: userId, is_active: true } });

  if (!user) {
    throw ApiError.notFound('Tài khoản không tồn tại');
  }


  const isCurrentPasswordValid = await user.comparePassword(current_password);
  if (!isCurrentPasswordValid) {
    throw ApiError.badRequest('Mật khẩu hiện tại không đúng');
  }


  const isSamePassword = await user.comparePassword(new_password);
  if (isSamePassword) {
    throw ApiError.badRequest('Mật khẩu mới phải khác mật khẩu hiện tại');
  }


  const salt = await bcrypt.genSalt(12);
  user.password_hash = await bcrypt.hash(new_password, salt);
  await user.save();

  return { message: 'Đổi mật khẩu thành công' };
};

module.exports = {
  register,
  verifyOtp,
  resendRegisterOtp,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  getMe,
  changePassword,
};
