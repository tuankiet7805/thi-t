const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const authSchemas = require('../validators/auth.schema');

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Đăng ký tài khoản mới
 *     description: Nhận thông tin → lưu pending vào REGISTRATION_OTPS → gửi OTP qua email (hiện tại log ra console)
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [full_name, email, password, confirm_password]
 *             properties:
 *               full_name:        { type: string, example: Nguyen Van A }
 *               email:            { type: string, format: email, example: user@example.com }
 *               phone:            { type: string, example: '0912345678' }
 *               password:         { type: string, minLength: 8, example: Abc12345, description: 'Phải có chữ hoa, chữ thường và số' }
 *               confirm_password: { type: string, example: Abc12345 }
 *     responses:
 *       201:
 *         description: Gửi OTP thành công. Xem OTP trong console của server.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     email: { type: string, example: user@example.com }
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/register', validate(authSchemas.register), authController.register);

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Xác thực OTP đăng ký → tạo tài khoản
 *     description: Sau khi nhận OTP từ email (hoặc console server), nhập vào đây để hoàn tất đăng ký và nhận token.
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp_code]
 *             properties:
 *               email:    { type: string, format: email, example: user@example.com }
 *               otp_code: { type: string, minLength: 6, maxLength: 6, example: '123456' }
 *     responses:
 *       201:
 *         description: Tạo tài khoản thành công, trả về token
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:   { $ref: '#/components/schemas/User' }
 *                     tokens: { $ref: '#/components/schemas/TokenPair' }
 *       400:
 *         description: OTP sai hoặc đã hết hạn
 */
router.post('/verify-otp', validate(authSchemas.verifyOtp), authController.verifyOtp);

/**
 * @swagger
 * /auth/resend-otp:
 *   post:
 *     summary: Gửi lại OTP đăng ký
 *     description: Có cooldown 60 giây giữa các lần gửi
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email, example: user@example.com }
 *     responses:
 *       200:
 *         description: Gửi lại OTP thành công
 *       429:
 *         description: Cooldown - chờ ít nhất 60 giây
 */
router.post('/resend-otp', validate(authSchemas.resendOtp), authController.resendOtp);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Đăng nhập
 *     description: |
 *       Đăng nhập bằng email + password.
 *
 *       **Tài khoản test (password: Admin123):**
 *       - admin@aishop.com
 *       - seller@aishop.com
 *       - customer@aishop.com
 *       - shipper@aishop.com
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, format: email, example: admin@aishop.com }
 *               password: { type: string, example: Admin123 }
 *           examples:
 *             admin:    { value: { email: admin@aishop.com,    password: Admin123 } }
 *             seller:   { value: { email: seller@aishop.com,   password: Admin123 } }
 *             customer: { value: { email: customer@aishop.com, password: Admin123 } }
 *             shipper:  { value: { email: shipper@aishop.com,  password: Admin123 } }
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:   { $ref: '#/components/schemas/User' }
 *                     tokens: { $ref: '#/components/schemas/TokenPair' }
 *       401:
 *         description: Sai email hoặc mật khẩu
 */
router.post('/login', validate(authSchemas.login), authController.login);

/**
 * @swagger
 * /auth/refresh-token:
 *   post:
 *     summary: Làm mới access token
 *     description: Dùng refreshToken (7 ngày) để lấy accessToken mới (15 phút)
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... }
 *     responses:
 *       200:
 *         description: Trả về accessToken mới
 */
router.post('/refresh-token', validate(authSchemas.refreshToken), authController.refreshToken);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Quên mật khẩu — gửi OTP reset
 *     description: Gửi OTP đặt lại mật khẩu. Luôn trả 200 dù email tồn tại hay không (chống email enumeration).
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email, example: customer@aishop.com }
 *     responses:
 *       200:
 *         description: OTP đã được gửi (xem console server)
 */
router.post('/forgot-password', validate(authSchemas.forgotPassword), authController.forgotPassword);

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Đặt lại mật khẩu bằng OTP
 *     tags: [🔐 Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp_code, new_password, confirm_new_password]
 *             properties:
 *               email:                { type: string, format: email }
 *               otp_code:             { type: string, minLength: 6, maxLength: 6, example: '654321' }
 *               new_password:         { type: string, minLength: 8, example: NewPass123 }
 *               confirm_new_password: { type: string, example: NewPass123 }
 *     responses:
 *       200:
 *         description: Đặt lại mật khẩu thành công
 *       400:
 *         description: OTP sai hoặc hết hạn
 */
router.post('/reset-password', validate(authSchemas.resetPassword), authController.resetPassword);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Đăng xuất
 *     tags: [🔐 Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Đăng xuất thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/logout', protect, authController.logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Lấy thông tin tài khoản đang đăng nhập
 *     tags: [🔐 Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Thông tin user
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/User' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/me', protect, authController.getMe);

/**
 * @swagger
 * /auth/change-password:
 *   put:
 *     summary: Đổi mật khẩu (khi đã đăng nhập)
 *     tags: [🔐 Auth]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [current_password, new_password, confirm_new_password]
 *             properties:
 *               current_password:     { type: string, example: Admin123 }
 *               new_password:         { type: string, minLength: 8, example: NewAdmin456 }
 *               confirm_new_password: { type: string, example: NewAdmin456 }
 *     responses:
 *       200:
 *         description: Đổi mật khẩu thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.put('/change-password', protect, validate(authSchemas.changePassword), authController.changePassword);

module.exports = router;
