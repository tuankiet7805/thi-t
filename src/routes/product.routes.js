const { Router } = require('express');
const productController = require('../controllers/product.controller');
const { protect, authorize, optionalAuth } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const productSchemas = require('../validators/product.schema');
const { uploadProductImage } = require('../middlewares/upload.middleware');

const router = Router();

/**
 * @swagger
 * /products/my:
 *   get:
 *     summary: Xem tất cả sản phẩm của tôi (Seller)
 *     description: '**Quyền: Seller, Admin** — Trả về cả sản phẩm chưa được duyệt'
 *     tags: [🛍️ Product]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - name: sort_by
 *         in: query
 *         schema: { type: string, enum: [newest, oldest, price_asc, price_desc], default: newest }
 *       - name: is_approved
 *         in: query
 *         schema: { type: boolean }
 *         description: Lọc theo trạng thái duyệt
 *     responses:
 *       200:
 *         description: Danh sách sản phẩm của seller
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/my', protect, authorize('seller', 'admin'), validate(productSchemas.getProducts), productController.getMyProducts);

/**
 * @swagger
 * /products/admin/{id}:
 *   delete:
 *     summary: Admin xóa bất kỳ sản phẩm
 *     description: '**Quyền: Admin** — Xóa sản phẩm bất kể seller là ai'
 *     tags: [🛍️ Product]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Xóa thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/admin/:id', protect, authorize('admin'), validate(productSchemas.productId), productController.deleteProductAdmin);

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Danh sách sản phẩm (public)
 *     description: |
 *       - **Guest/Customer:** Chỉ thấy sản phẩm đã duyệt (`is_approved=true`)
 *       - **Admin:** Thấy tất cả kể cả chưa duyệt
 *     tags: [🛍️ Product]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - name: search
 *         in: query
 *         schema: { type: string, example: iphone }
 *         description: Tìm kiếm theo tên
 *       - name: category_id
 *         in: query
 *         schema: { type: integer, example: 1 }
 *       - name: min_price
 *         in: query
 *         schema: { type: number, example: 1000000 }
 *       - name: max_price
 *         in: query
 *         schema: { type: number, example: 50000000 }
 *       - name: sort_by
 *         in: query
 *         schema: { type: string, enum: [newest, oldest, price_asc, price_desc, name_asc], default: newest }
 *     responses:
 *       200:
 *         description: Danh sách sản phẩm có phân trang
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { type: array, items: { $ref: '#/components/schemas/Product' } }
 *                 pagination: { $ref: '#/components/schemas/Pagination' }
 */
router.get('/', optionalAuth, validate(productSchemas.getProducts), productController.getProducts);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Chi tiết sản phẩm
 *     tags: [🛍️ Product]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Thông tin sản phẩm
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/Product' }
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', optionalAuth, validate(productSchemas.productId), productController.getProductById);

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Tạo sản phẩm mới (có upload ảnh)
 *     description: |
 *       **Quyền: Seller, Admin**
 *
 *       Content-Type phải là `multipart/form-data`.
 *       Dùng Postman → Body → form-data:
 *       - Các field text: `name`, `price`, `stock`, `category_id`, `description`
 *       - File: `image` (jpg/png/webp, tối đa 5MB)
 *
 *       Sản phẩm mới sẽ ở trạng thái `is_approved = false`, cần Admin duyệt.
 *     tags: [🛍️ Product]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, price, category_id]
 *             properties:
 *               name:        { type: string, example: iPhone 15 Pro Max }
 *               price:       { type: number, example: 34990000 }
 *               stock:       { type: integer, example: 50 }
 *               category_id: { type: integer, example: 1 }
 *               description: { type: string }
 *               image:       { type: string, format: binary, description: 'Ảnh sản phẩm (jpg/png/webp)' }
 *     responses:
 *       201:
 *         description: Tạo sản phẩm thành công, chờ admin duyệt
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/Product' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post('/', protect, authorize('seller', 'admin'), uploadProductImage, validate(productSchemas.createProduct), productController.createProduct);

/**
 * @swagger
 * /products/{id}:
 *   put:
 *     summary: Cập nhật sản phẩm (Seller — chỉ sản phẩm của mình)
 *     description: '**Quyền: Seller, Admin** — Seller chỉ sửa được sản phẩm của chính mình'
 *     tags: [🛍️ Product]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:        { type: string }
 *               price:       { type: number }
 *               stock:       { type: integer }
 *               category_id: { type: integer }
 *               description: { type: string }
 *               image:       { type: string, format: binary }
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put('/:id', protect, authorize('seller', 'admin'), uploadProductImage, validate(productSchemas.updateProduct), productController.updateProduct);

/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Xóa sản phẩm (Seller — chỉ sản phẩm của mình)
 *     description: '**Quyền: Seller** — Chỉ xóa được sản phẩm của chính mình'
 *     tags: [🛍️ Product]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Xóa thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', protect, authorize('seller', 'admin'), validate(productSchemas.productId), productController.deleteProduct);

/**
 * @swagger
 * /products/{id}/approve:
 *   patch:
 *     summary: Duyệt hoặc từ chối sản phẩm
 *     description: |
 *       **Quyền: Admin**
 *
 *       - `is_approved: true` → Sản phẩm hiển thị công khai
 *       - `is_approved: false` → Ẩn sản phẩm
 *     tags: [🛍️ Product]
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
 *             required: [is_approved]
 *             properties:
 *               is_approved: { type: boolean, example: true }
 *           examples:
 *             approve: { value: { is_approved: true } }
 *             reject:  { value: { is_approved: false } }
 *     responses:
 *       200:
 *         description: Cập nhật trạng thái duyệt thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/approve', protect, authorize('admin'), validate(productSchemas.approveProduct), productController.approveProduct);

module.exports = router;
