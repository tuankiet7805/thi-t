const { Router } = require('express');
const { StatusCodes } = require('http-status-codes');
const ApiResponse = require('../utils/ApiResponse');

const authRoutes = require('./auth.routes');           
const categoryRoutes = require('./category.routes');   
const productRoutes = require('./product.routes');     
const cartRoutes = require('./cart.routes');           
const orderRoutes = require('./order.routes');         

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Kiểm tra trạng thái server
 *     description: Dùng bởi load balancer, monitoring systems. Không cần xác thực.
 *     tags: [❤️ Health]
 *     responses:
 *       200:
 *         description: Server đang hoạt động bình thường
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:      { type: string, example: healthy }
 *                     environment: { type: string, example: development }
 *                     timestamp:   { type: string, format: date-time }
 *                     version:     { type: string, example: 1.0.0 }
 */
router.get('/health', (req, res) => {
  return ApiResponse.ok(res, 'Server đang hoạt động bình thường', {
    status: 'healthy',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

router.use('/auth', authRoutes);               
router.use('/categories', categoryRoutes);     
router.use('/products', productRoutes);        
router.use('/cart', cartRoutes);               
router.use('/orders', orderRoutes);            

module.exports = router;
