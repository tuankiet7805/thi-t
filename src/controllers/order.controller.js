const orderService = require('../services/order.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../middlewares/asyncHandler');

const checkout = asyncHandler(async (req, res) => {
  const orders = await orderService.checkout(req.user.id, req.body);

  return ApiResponse.created(
    res,
    `Đặt hàng thành công! Đã tạo ${orders.length} đơn hàng.`,
    orders
  );
});

const getMyOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getMyOrders(req.user.id, req.query);

  return ApiResponse.ok(
    res,
    'Lấy danh sách đơn hàng thành công',
    result.orders,
    result.pagination
  );
});

const getMyOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getMyOrderById(
    Number(req.params.id),
    req.user.id
  );

  return ApiResponse.ok(res, 'Lấy chi tiết đơn hàng thành công', order);
});

const getSellerOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getSellerOrders(req.user.id, req.query);

  return ApiResponse.ok(
    res,
    'Lấy danh sách đơn bán thành công',
    result.orders,
    result.pagination
  );
});

const getSellerOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getSellerOrderById(
    Number(req.params.id),
    req.user.id
  );

  return ApiResponse.ok(res, 'Lấy chi tiết đơn hàng thành công', order);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getAllOrders(req.query);

  return ApiResponse.ok(
    res,
    'Lấy danh sách đơn hàng thành công',
    result.orders,
    result.pagination
  );
});

const getOrderByIdAdmin = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderByIdAdmin(Number(req.params.id));

  return ApiResponse.ok(res, 'Lấy chi tiết đơn hàng thành công', order);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const orderId = Number(req.params.id);
  const { role, id: userId } = req.user;

  const order = await orderService.updateOrderStatus(orderId, status, role, userId);

  const statusMessages = {
    processing: 'Đã xác nhận đơn hàng, đang chuẩn bị hàng',
    shipping:   'Đơn hàng đã được giao cho đơn vị vận chuyển',
    delivered:  'Đã xác nhận giao hàng thành công',
    cancelled:  'Đã hủy đơn hàng',
  };

  return ApiResponse.ok(
    res,
    statusMessages[status] || `Đã cập nhật trạng thái thành "${status}"`,
    order
  );
});

module.exports = {
  checkout,
  getMyOrders,
  getMyOrderById,
  getSellerOrders,
  getSellerOrderById,
  getAllOrders,
  getOrderByIdAdmin,
  updateOrderStatus,
};
