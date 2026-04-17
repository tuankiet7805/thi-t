const { Router } = require('express');
const orderController = require('../controllers/order.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const orderSchemas = require('../validators/order.schema');

const router = Router();

/**
 * @swagger
 * /orders/checkout:
 *   post:
 *     summary: Đặt hàng từ giỏ hàng (Checkout)
 *     description: |
 *       **Quyền: Customer**
 *
 *       Tạo đơn hàng từ giỏ hàng trong **một DB Transaction duy nhất**:
 *       - Group cart items theo từng seller → tạo **nhiều đơn hàng riêng biệt**
 *       - Trừ stock từng sản phẩm (có SELECT FOR UPDATE chống race condition)
 *       - Xóa cart items đã checkout
 *       - Nếu bất kỳ bước nào thất bại → rollback toàn bộ
 *
 *       Có thể chọn lọc items cần checkout bằng `cart_item_ids`.
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [shipping_address, shipping_phone]
 *             properties:
 *               cart_item_ids:
 *                 type: array
 *                 items: { type: integer }
 *                 example: [1, 2]
 *                 description: Nếu không truyền → checkout toàn bộ giỏ hàng
 *               shipping_address:
 *                 type: string
 *                 example: "Số 1 Lê Lợi, Quận 1, TP.HCM"
 *                 minLength: 10
 *               shipping_phone:
 *                 type: string
 *                 example: "0912345678"
 *               payment_method:
 *                 type: string
 *                 enum: [cod, bank_transfer, momo, vnpay]
 *                 default: cod
 *               shipping_fee:
 *                 type: number
 *                 default: 0
 *                 example: 30000
 *               note:
 *                 type: string
 *                 example: "Gọi trước khi giao"
 *     responses:
 *       201:
 *         description: Đặt hàng thành công. Trả về mảng orders (1 đơn/seller).
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Order' }
 *       400:
 *         description: Giỏ hàng trống / Sản phẩm hết hàng / Không đủ stock
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/checkout', protect, authorize('customer', 'admin'), validate(orderSchemas.checkout), orderController.checkout);

/**
 * @swagger
 * /orders/my:
 *   get:
 *     summary: Xem danh sách đơn hàng của tôi (Customer)
 *     description: '**Quyền: Customer** — Lấy đơn hàng đã đặt, hỗ trợ lọc theo status'
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - name: status
 *         in: query
 *         schema: { type: string, enum: [pending, processing, shipping, delivered, cancelled] }
 *       - name: sort_by
 *         in: query
 *         schema: { type: string, enum: [newest, oldest, total_asc, total_desc], default: newest }
 *     responses:
 *       200:
 *         description: Danh sách đơn hàng
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { type: array, items: { $ref: '#/components/schemas/Order' } }
 *                 pagination: { $ref: '#/components/schemas/Pagination' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/my', protect, authorize('customer', 'admin'), validate(orderSchemas.getOrders), orderController.getMyOrders);

/**
 * @swagger
 * /orders/my/{id}:
 *   get:
 *     summary: Chi tiết một đơn hàng của tôi (Customer)
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Chi tiết đơn hàng kèm items
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/Order' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/my/:id', protect, authorize('customer', 'admin'), validate(orderSchemas.orderId), orderController.getMyOrderById);

/**
 * @swagger
 * /orders/seller:
 *   get:
 *     summary: Xem đơn hàng bán của tôi (Seller)
 *     description: '**Quyền: Seller** — Danh sách các đơn hàng khách đặt từ cửa hàng của mình'
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - name: status
 *         in: query
 *         schema: { type: string, enum: [pending, processing, shipping, delivered, cancelled] }
 *     responses:
 *       200:
 *         description: Danh sách đơn bán
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/seller', protect, authorize('seller', 'admin'), validate(orderSchemas.getOrders), orderController.getSellerOrders);

/**
 * @swagger
 * /orders/seller/{id}:
 *   get:
 *     summary: Chi tiết đơn bán (Seller)
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Chi tiết đơn hàng
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/seller/:id', protect, authorize('seller', 'admin'), validate(orderSchemas.orderId), orderController.getSellerOrderById);

/**
 * @swagger
 * /orders/admin:
 *   get:
 *     summary: Xem tất cả đơn hàng (Admin)
 *     description: '**Quyền: Admin** — Xem tất cả đơn hàng trong hệ thống'
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - name: status
 *         in: query
 *         schema: { type: string, enum: [pending, processing, shipping, delivered, cancelled] }
 *       - name: user_id
 *         in: query
 *         schema: { type: integer }
 *         description: Lọc theo customer
 *       - name: seller_id
 *         in: query
 *         schema: { type: integer }
 *         description: Lọc theo seller
 *     responses:
 *       200:
 *         description: Danh sách tất cả đơn hàng
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/admin', protect, authorize('admin'), validate(orderSchemas.getOrders), orderController.getAllOrders);

/**
 * @swagger
 * /orders/admin/{id}:
 *   get:
 *     summary: Chi tiết bất kỳ đơn hàng (Admin)
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Chi tiết đơn hàng
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/admin/:id', protect, authorize('admin'), validate(orderSchemas.orderId), orderController.getOrderByIdAdmin);

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     summary: Cập nhật trạng thái đơn hàng
 *     description: |
 *       **Quyền: Customer, Seller, Admin, Shipper**
 *
 *       Áp dụng State Machine — chỉ những chuyển trạng thái hợp lệ được cho phép:
 *
 *       | Từ | Sang | Ai được phép |
 *       |-----|------|----|
 *       | `pending` | `processing` | seller, admin |
 *       | `pending` | `cancelled` | **customer**, seller, admin |
 *       | `processing` | `shipping` | seller, admin |
 *       | `processing` | `cancelled` | admin |
 *       | `shipping` | `delivered` | shipper, admin |
 *       | `delivered` / `cancelled` | — | *(khoá)* |
 *
 *       ⚠️ Khi hủy đơn (`cancelled`) từ `pending`/`processing`: **stock tự động được hoàn lại**.
 *     tags: [📋 Order]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, processing, shipping, delivered, cancelled]
 *                 example: processing
 *           examples:
 *             seller_confirm: { value: { status: processing },  summary: 'Seller xác nhận đơn' }
 *             seller_ship:    { value: { status: shipping },    summary: 'Seller bàn giao shipper' }
 *             shipper_done:   { value: { status: delivered },   summary: 'Shipper xác nhận giao xong' }
 *             customer_cancel:{ value: { status: cancelled },   summary: 'Customer hủy đơn (chỉ khi pending)' }
 *     responses:
 *       200:
 *         description: Cập nhật trạng thái thành công
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/Order' }
 *       400:
 *         description: Transition không hợp lệ với role hiện tại
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/status', protect, authorize('customer', 'seller', 'admin', 'shipper'), validate(orderSchemas.updateStatus), orderController.updateOrderStatus);

module.exports = router;
