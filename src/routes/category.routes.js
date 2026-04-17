const { Router } = require('express');
const categoryController = require('../controllers/category.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate');
const categorySchemas = require('../validators/category.schema');

const router = Router();

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Lấy danh sách tất cả danh mục
 *     description: Public. Kèm số lượng sản phẩm đã duyệt trong mỗi danh mục.
 *     tags: [📦 Category]
 *     responses:
 *       200:
 *         description: Danh sách danh mục
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Category' }
 */
router.get('/', categoryController.getAllCategories);

/**
 * @swagger
 * /categories/{id}:
 *   get:
 *     summary: Chi tiết một danh mục
 *     tags: [📦 Category]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: Danh mục tìm thấy
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/Category' }
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', validate(categorySchemas.categoryId), categoryController.getCategoryById);

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Tạo danh mục mới
 *     description: '**Quyền: Admin**'
 *     tags: [📦 Category]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:        { type: string, example: Đồ chơi }
 *               description: { type: string, example: Đồ chơi trẻ em các loại }
 *     responses:
 *       201:
 *         description: Tạo thành công
 *         content:
 *           application/json:
 *             schema:
 *               properties:
 *                 data: { $ref: '#/components/schemas/Category' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       409:
 *         description: Tên danh mục đã tồn tại
 */
router.post('/', protect, authorize('admin'), validate(categorySchemas.createCategory), categoryController.createCategory);

/**
 * @swagger
 * /categories/{id}:
 *   put:
 *     summary: Cập nhật danh mục
 *     description: '**Quyền: Admin**'
 *     tags: [📦 Category]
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
 *             properties:
 *               name:        { type: string, example: Điện thoại & Phụ kiện }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put('/:id', protect, authorize('admin'), validate(categorySchemas.updateCategory), categoryController.updateCategory);

/**
 * @swagger
 * /categories/{id}:
 *   delete:
 *     summary: Xóa danh mục
 *     description: |
 *       **Quyền: Admin**
 *
 *       ⚠️ Không thể xóa nếu còn sản phẩm thuộc danh mục này.
 *     tags: [📦 Category]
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
 *       409:
 *         description: Còn sản phẩm trong danh mục
 */
router.delete('/:id', protect, authorize('admin'), validate(categorySchemas.categoryId), categoryController.deleteCategory);

module.exports = router;
