const { Router } = require('express');
const cartController = require('../controllers/cart.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const cartSchemas = require('../validators/cart.schema');

const router = Router();

const cartAuth = [protect, authorize('customer', 'admin')];

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Xem giỏ hàng
 *     description: '**Quyền: Customer** — Kèm thông tin sản phẩm và tổng tiền'
 *     tags: [🛒 Cart]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Giỏ hàng hiện tại
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/CartItem' }
 *                 pagination:
 *                   $ref: '#/components/schemas/CartSummary'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', ...cartAuth, cartController.getCart);

/**
 * @swagger
 * /cart:
 *   post:
 *     summary: Thêm sản phẩm vào giỏ hàng
 *     description: |
 *       **Quyền: Customer**
 *
 *       Nếu sản phẩm đã có trong giỏ → tự động **cộng thêm** số lượng (không tạo dòng mới).
 *     tags: [🛒 Cart]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id]
 *             properties:
 *               product_id: { type: integer, example: 1 }
 *               quantity:   { type: integer, minimum: 1, default: 1, example: 2 }
 *     responses:
 *       201:
 *         description: Đã thêm vào giỏ hàng
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/CartItem' }
 *       400:
 *         description: Không đủ tồn kho hoặc sản phẩm không available
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/', ...cartAuth, validate(cartSchemas.addToCart), cartController.addToCart);

/**
 * @swagger
 * /cart:
 *   delete:
 *     summary: Xóa toàn bộ giỏ hàng
 *     description: '**Quyền: Customer**'
 *     tags: [🛒 Cart]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Đã xóa toàn bộ giỏ hàng
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.delete('/', ...cartAuth, cartController.clearCart);

/**
 * @swagger
 * /cart/{id}:
 *   put:
 *     summary: Cập nhật số lượng sản phẩm trong giỏ
 *     description: '**Quyền: Customer** — `id` là ID của cart item (không phải product_id)'
 *     tags: [🛒 Cart]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *         description: ID của cart item
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity: { type: integer, minimum: 1, maximum: 999, example: 5 }
 *     responses:
 *       200:
 *         description: Đã cập nhật số lượng
 *       400:
 *         description: Không đủ tồn kho
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put('/:id', ...cartAuth, validate(cartSchemas.updateCartItem), cartController.updateCartItem);

/**
 * @swagger
 * /cart/{id}:
 *   delete:
 *     summary: Xóa một sản phẩm khỏi giỏ hàng
 *     description: '**Quyền: Customer** — `id` là ID của cart item'
 *     tags: [🛒 Cart]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Đã xóa sản phẩm khỏi giỏ
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', ...cartAuth, validate(cartSchemas.removeCartItem), cartController.removeCartItem);

module.exports = router;
