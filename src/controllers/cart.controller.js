const cartService = require('../services/cart.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../middlewares/asyncHandler');

const getCart = asyncHandler(async (req, res) => {
  const result = await cartService.getCart(req.user.id);

  return ApiResponse.ok(res, 'Lấy giỏ hàng thành công', result.items, result.summary);
});

const addToCart = asyncHandler(async (req, res) => {
  const { product_id, quantity } = req.body;

  const cartItem = await cartService.addToCart(req.user.id, { product_id, quantity });

  return ApiResponse.created(res, 'Đã thêm sản phẩm vào giỏ hàng', cartItem);
});

const updateCartItem = asyncHandler(async (req, res) => {
  const cartItem = await cartService.updateCartItem(
    Number(req.params.id),
    req.user.id,
    req.body.quantity
  );

  return ApiResponse.ok(res, 'Đã cập nhật số lượng', cartItem);
});

const removeCartItem = asyncHandler(async (req, res) => {
  await cartService.removeCartItem(Number(req.params.id), req.user.id);

  return ApiResponse.ok(res, 'Đã xóa sản phẩm khỏi giỏ hàng');
});

const clearCart = asyncHandler(async (req, res) => {
  await cartService.clearCart(req.user.id);

  return ApiResponse.ok(res, 'Đã xóa toàn bộ giỏ hàng');
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
