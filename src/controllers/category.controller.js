const categoryService = require('../services/category.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../middlewares/asyncHandler');

const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories();

  return ApiResponse.ok(res, 'Lấy danh sách danh mục thành công', categories);
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(Number(req.params.id));

  return ApiResponse.ok(res, 'Lấy thông tin danh mục thành công', category);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const category = await categoryService.createCategory({ name, description });

  return ApiResponse.created(res, 'Tạo danh mục thành công', category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(
    Number(req.params.id),
    req.body
  );

  return ApiResponse.ok(res, 'Cập nhật danh mục thành công', category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(Number(req.params.id));

  return ApiResponse.ok(res, 'Xóa danh mục thành công');
});

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
