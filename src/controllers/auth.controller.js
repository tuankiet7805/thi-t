const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../middlewares/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { full_name, email, phone, password } = req.body;

  const result = await authService.register({ full_name, email, phone, password });

  return ApiResponse.created(res, result.message, {
    email: result.email,
  });
});

const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp_code } = req.body;

  const result = await authService.verifyOtp({ email, otp_code });

  return ApiResponse.created(res, result.message, {
    user: result.user,
    tokens: result.tokens,
  });
});

const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const result = await authService.resendRegisterOtp({ email });

  return ApiResponse.ok(res, result.message);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({ email, password });

  return ApiResponse.ok(res, result.message, {
    user: result.user,
    tokens: result.tokens,
  });
});

const logout = asyncHandler(async (req, res) => {


  return ApiResponse.ok(res, 'Đăng xuất thành công. Vui lòng xóa token trên client');
});

const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;

  const result = await authService.refreshToken({ refreshToken: token });

  return ApiResponse.ok(res, result.message, {
    accessToken: result.accessToken,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const result = await authService.forgotPassword({ email });


  return ApiResponse.ok(res, result.message);
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp_code, new_password } = req.body;

  const result = await authService.resetPassword({ email, otp_code, new_password });

  return ApiResponse.ok(res, result.message);
});

const getMe = asyncHandler(async (req, res) => {


  const user = await authService.getMe(req.user.id);

  return ApiResponse.ok(res, 'Lấy thông tin thành công', user);
});

const changePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;

  const result = await authService.changePassword(req.user.id, {
    current_password,
    new_password,
  });

  return ApiResponse.ok(res, result.message);
});

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  getMe,
  changePassword,
};
