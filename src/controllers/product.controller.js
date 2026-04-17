const productService = require('../services/product.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../middlewares/asyncHandler');
const { getFileUrl } = require('../middlewares/upload.middleware');

const getProducts = asyncHandler(async (req, res) => {
  const role = req.user?.role; 

  let result;

  if (role === 'admin') {

    result = await productService.getAllProductsAdmin(req.query);
  } else {

    result = await productService.getApprovedProducts(req.query);
  }

  return ApiResponse.ok(
    res,
    'Lấy danh sách sản phẩm thành công',
    result.products,
    result.pagination
  );
});

const getProductById = asyncHandler(async (req, res) => {
  const productId = Number(req.params.id);
  const role = req.user?.role;
  const userId = req.user?.id;

  let product;

  if (role === 'admin') {
    product = await productService.getProductByIdAdmin(productId);
  } else if (role === 'seller') {

    try {
      product = await productService.getProductByIdAdmin(productId);

      if (product.seller_id !== userId && !product.is_approved) {
        throw new Error('not found');
      }
    } catch {
      product = await productService.getApprovedProductById(productId);
    }
  } else {
    product = await productService.getApprovedProductById(productId);
  }

  return ApiResponse.ok(res, 'Lấy thông tin sản phẩm thành công', product);
});

const getMyProducts = asyncHandler(async (req, res) => {
  const result = await productService.getMyProducts(req.user.id, req.query);

  return ApiResponse.ok(
    res,
    'Lấy danh sách sản phẩm của bạn thành công',
    result.products,
    result.pagination
  );
});

const createProduct = asyncHandler(async (req, res) => {

  const imageUrl = req.file
    ? getFileUrl(req.file.filename, 'products')
    : null;

  const product = await productService.createProduct(
    req.user.id,
    req.body,
    imageUrl
  );

  return ApiResponse.created(
    res,
    'Tạo sản phẩm thành công. Sản phẩm đang chờ admin duyệt.',
    product
  );
});

const updateProduct = asyncHandler(async (req, res) => {
  const productId = Number(req.params.id);
  const sellerId = req.user.id;


  const newImageUrl = req.file
    ? getFileUrl(req.file.filename, 'products')
    : null;

  const product = await productService.updateProduct(
    productId,
    sellerId,
    req.body,
    newImageUrl
  );

  return ApiResponse.ok(res, 'Cập nhật sản phẩm thành công', product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(
    Number(req.params.id),
    req.user.id
  );

  return ApiResponse.ok(res, 'Xóa sản phẩm thành công');
});

const approveProduct = asyncHandler(async (req, res) => {
  const { is_approved } = req.body;
  const productId = Number(req.params.id);

  const product = await productService.approveProduct(productId, is_approved);

  const message = is_approved
    ? 'Sản phẩm đã được duyệt và hiển thị công khai'
    : 'Sản phẩm đã bị từ chối (ẩn khỏi danh sách)';

  return ApiResponse.ok(res, message, product);
});

const deleteProductAdmin = asyncHandler(async (req, res) => {
  await productService.deleteProductAdmin(Number(req.params.id));

  return ApiResponse.ok(res, 'Xóa sản phẩm thành công');
});

module.exports = {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  approveProduct,
  deleteProductAdmin,
};
