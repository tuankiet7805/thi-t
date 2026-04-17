const { Op } = require('sequelize');
const { sequelize, Cart, Product, Order, OrderItem, User, Category } = require('../models');
const { STATUS_TRANSITIONS } = require('../models/Order');
const cartService = require('./cart.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { logger } = require('../utils/logger');

const USER_SAFE_ATTRS = ['id', 'full_name', 'email', 'phone', 'avatar_url'];

const checkout = async (userId, checkoutData) => {
  const {
    cart_item_ids,
    shipping_address,
    shipping_phone,
    payment_method = 'cod',
    note,
    shipping_fee = 0,
  } = checkoutData;


  const cartWhere = { user_id: userId };
  if (cart_item_ids && cart_item_ids.length > 0) {
    cartWhere.id = { [Op.in]: cart_item_ids };
  }

  const cartItems = await Cart.findAll({
    where: cartWhere,
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'name', 'price', 'stock', 'is_approved', 'seller_id'],
      },
    ],
  });

  if (cartItems.length === 0) {
    throw ApiError.badRequest('Giỏ hàng trống hoặc không có sản phẩm nào được chọn');
  }


  const unavailableItems = [];

  for (const item of cartItems) {
    const product = item.product;

    if (!product.is_approved) {
      unavailableItems.push(`"${product.name}" (không còn bán)`);
    } else if (product.stock < item.quantity) {
      unavailableItems.push(
        `"${product.name}" (yêu cầu ${item.quantity}, còn ${product.stock})`
      );
    }
  }

  if (unavailableItems.length > 0) {
    throw ApiError.badRequest(
      `Một số sản phẩm không thể đặt hàng:\n${unavailableItems.join('\n')}`
    );
  }


  const sellerGroups = {};
  for (const item of cartItems) {
    const sellerId = item.product.seller_id;
    if (!sellerGroups[sellerId]) {
      sellerGroups[sellerId] = [];
    }
    sellerGroups[sellerId].push(item);
  }


  const createdOrders = [];

  const t = await sequelize.transaction();

  try {
    for (const [sellerId, items] of Object.entries(sellerGroups)) {

      const totalAmount = items.reduce((sum, item) => {
        return sum + parseFloat(item.product.price) * item.quantity;
      }, 0);


      const order = await Order.create(
        {
          user_id: userId,
          seller_id: parseInt(sellerId),
          total_amount: Math.round(totalAmount * 100) / 100,
          shipping_fee: shipping_fee,
          payment_method,
          shipping_address,
          shipping_phone,
          note: note || null,
          status: 'pending',
        },
        { transaction: t }
      );


      const orderItemsData = items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: parseFloat(item.product.price), 
      }));

      await OrderItem.bulkCreate(orderItemsData, { transaction: t });


      for (const item of items) {

        const product = await Product.findByPk(item.product.id, {
          lock: t.LOCK.UPDATE,
          transaction: t,
        });

        if (product.stock < item.quantity) {

          throw ApiError.badRequest(
            `Sản phẩm "${product.name}" vừa hết hàng trong lúc bạn đặt`
          );
        }

        product.stock -= item.quantity;
        await product.save({ transaction: t });
      }

      createdOrders.push(order);
    }


    const checkedOutCartIds = cartItems.map((item) => item.id);
    await cartService.clearCart(userId, checkedOutCartIds, t);


    await t.commit();

    logger.info(
      `[Order] Checkout thành công: user=${userId}, orders=[${createdOrders.map((o) => o.id).join(',')}]`
    );

  } catch (err) {
    await t.rollback();
    logger.error(`[Order] Checkout thất bại, đã rollback: ${err.message}`);
    throw err; 
  }


  const orderIds = createdOrders.map((o) => o.id);
  return getOrdersByIds(orderIds);
};

const ORDER_DETAIL_INCLUDE = [
  {
    model: User,
    as: 'customer',
    attributes: USER_SAFE_ATTRS,
  },
  {
    model: User,
    as: 'seller',
    attributes: USER_SAFE_ATTRS,
  },
  {
    model: OrderItem,
    as: 'items',
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'name', 'image_url', 'price'],
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
      },
    ],
  },
];

const getOrdersByIds = async (orderIds) => {
  return Order.findAll({
    where: { id: { [Op.in]: orderIds } },
    include: ORDER_DETAIL_INCLUDE,
    order: [['created_at', 'DESC']],
  });
};

const buildOrderSort = (sortBy) => {
  const map = {
    newest:     [['created_at', 'DESC']],
    oldest:     [['created_at', 'ASC']],
    total_asc:  [['total_amount', 'ASC']],
    total_desc: [['total_amount', 'DESC']],
  };
  return map[sortBy] || map.newest;
};

const getMyOrders = async (userId, query) => {
  const { page = 1, limit = 10, status, sort_by = 'newest' } = query;
  const offset = (page - 1) * limit;
  const where = { user_id: userId };
  if (status) where.status = status;

  const { count, rows } = await Order.findAndCountAll({
    where,
    include: ORDER_DETAIL_INCLUDE,
    order: buildOrderSort(sort_by),
    limit: parseInt(limit),
    offset,
    distinct: true,
  });

  return { orders: rows, pagination: ApiResponse.buildPagination(count, page, limit) };
};

const getMyOrderById = async (orderId, userId) => {
  const order = await Order.findOne({
    where: { id: orderId, user_id: userId },
    include: ORDER_DETAIL_INCLUDE,
  });

  if (!order) {
    throw ApiError.notFound('Không tìm thấy đơn hàng');
  }

  return order;
};

const getSellerOrders = async (sellerId, query) => {
  const { page = 1, limit = 10, status, sort_by = 'newest', user_id } = query;
  const offset = (page - 1) * limit;
  const where = { seller_id: sellerId };
  if (status) where.status = status;
  if (user_id) where.user_id = user_id; 

  const { count, rows } = await Order.findAndCountAll({
    where,
    include: ORDER_DETAIL_INCLUDE,
    order: buildOrderSort(sort_by),
    limit: parseInt(limit),
    offset,
    distinct: true,
  });

  return { orders: rows, pagination: ApiResponse.buildPagination(count, page, limit) };
};

const getSellerOrderById = async (orderId, sellerId) => {
  const order = await Order.findOne({
    where: { id: orderId, seller_id: sellerId },
    include: ORDER_DETAIL_INCLUDE,
  });

  if (!order) {
    throw ApiError.notFound('Không tìm thấy đơn hàng');
  }

  return order;
};

const getAllOrders = async (query) => {
  const { page = 1, limit = 10, status, sort_by = 'newest', user_id, seller_id } = query;
  const offset = (page - 1) * limit;
  const where = {};
  if (status) where.status = status;
  if (user_id) where.user_id = user_id;
  if (seller_id) where.seller_id = seller_id;

  const { count, rows } = await Order.findAndCountAll({
    where,
    include: ORDER_DETAIL_INCLUDE,
    order: buildOrderSort(sort_by),
    limit: parseInt(limit),
    offset,
    distinct: true,
  });

  return { orders: rows, pagination: ApiResponse.buildPagination(count, page, limit) };
};

const getOrderByIdAdmin = async (orderId) => {
  const order = await Order.findByPk(orderId, {
    include: ORDER_DETAIL_INCLUDE,
  });

  if (!order) {
    throw ApiError.notFound('Không tìm thấy đơn hàng');
  }

  return order;
};

const updateOrderStatus = async (orderId, newStatus, role, userId) => {

  let order;

  if (role === 'admin' || role === 'shipper') {
    order = await Order.findByPk(orderId);
  } else if (role === 'seller') {
    order = await Order.findOne({ where: { id: orderId, seller_id: userId } });
  } else {

    order = await Order.findOne({ where: { id: orderId, user_id: userId } });
  }

  if (!order) {
    throw ApiError.notFound('Không tìm thấy đơn hàng hoặc bạn không có quyền thao tác');
  }


  if (!order.canTransitionTo(newStatus, role)) {
    throw ApiError.badRequest(
      `Không thể chuyển từ trạng thái "${order.status}" sang "${newStatus}" với quyền ${role}`
    );
  }

  const oldStatus = order.status;
  order.status = newStatus;


  if (newStatus === 'cancelled' && ['pending', 'processing'].includes(oldStatus)) {
    const orderItems = await OrderItem.findAll({ where: { order_id: orderId } });

    const t = await sequelize.transaction();
    try {
      order.status = newStatus;
      await order.save({ transaction: t });


      for (const item of orderItems) {
        await Product.increment('stock', {
          by: item.quantity,
          where: { id: item.product_id },
          transaction: t,
        });
      }

      await t.commit();
      logger.info(`[Order] Đơn hàng #${orderId} đã hủy, hoàn stock thành công`);

    } catch (err) {
      await t.rollback();
      throw err;
    }
  } else {
    await order.save();
  }

  logger.info(`[Order] #${orderId}: ${oldStatus} → ${newStatus} (by ${role}=${userId})`);


  return Order.findByPk(orderId, { include: ORDER_DETAIL_INCLUDE });
};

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
