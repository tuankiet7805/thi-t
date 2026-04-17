const { Cart, Product, Category, User } = require('../models');
const ApiError = require('../utils/ApiError');

const PRODUCT_ATTRS = ['id', 'name', 'image_url', 'price', 'stock', 'is_approved', 'seller_id'];

const getCart = async (userId) => {
  const items = await Cart.findAll({
    where: { user_id: userId },
    include: [
      {
        model: Product,
        as: 'product',
        attributes: PRODUCT_ATTRS,
        include: [
          { model: Category, as: 'category', attributes: ['id', 'name'] },
          { model: User, as: 'seller', attributes: ['id', 'full_name'] },
        ],
      },
    ],
    order: [['created_at', 'DESC']],
  });


  let totalAmount = 0;
  let totalItems = 0;
  let hasUnavailable = false; 

  const itemsWithStatus = items.map((item) => {
    const product = item.product;
    const isAvailable = product.is_approved && product.stock >= item.quantity;

    if (!isAvailable) hasUnavailable = true;

    const subtotal = isAvailable ? parseFloat(product.price) * item.quantity : 0;
    totalAmount += subtotal;
    totalItems += item.quantity;

    return {
      ...item.toJSON(),
      subtotal,
      is_available: isAvailable, 
    };
  });

  return {
    items: itemsWithStatus,
    summary: {
      total_items: totalItems,
      total_amount: Math.round(totalAmount * 100) / 100, 
      item_count: items.length,
      has_unavailable_items: hasUnavailable,
    },
  };
};

const addToCart = async (userId, { product_id, quantity = 1 }) => {

  const product = await Product.findOne({
    where: { id: product_id, is_approved: true },
  });

  if (!product) {
    throw ApiError.notFound('Sản phẩm không tồn tại hoặc chưa được duyệt');
  }


  const existingItem = await Cart.findOne({
    where: { user_id: userId, product_id },
  });

  if (existingItem) {

    const newQuantity = existingItem.quantity + quantity;


    if (newQuantity > product.stock) {
      throw ApiError.badRequest(
        `Không đủ hàng. Tồn kho: ${product.stock}, bạn đang có ${existingItem.quantity} trong giỏ`
      );
    }

    existingItem.quantity = newQuantity;
    await existingItem.save();

    return Cart.findByPk(existingItem.id, {
      include: [{ model: Product, as: 'product', attributes: PRODUCT_ATTRS }],
    });
  }


  if (quantity > product.stock) {
    throw ApiError.badRequest(
      `Không đủ hàng. Chỉ còn ${product.stock} sản phẩm`
    );
  }

  if (product.stock === 0) {
    throw ApiError.badRequest('Sản phẩm hiện đã hết hàng');
  }

  const newItem = await Cart.create({ user_id: userId, product_id, quantity });

  return Cart.findByPk(newItem.id, {
    include: [{ model: Product, as: 'product', attributes: PRODUCT_ATTRS }],
  });
};

const updateCartItem = async (cartItemId, userId, quantity) => {

  const cartItem = await Cart.findOne({
    where: { id: cartItemId, user_id: userId },
    include: [{ model: Product, as: 'product', attributes: PRODUCT_ATTRS }],
  });

  if (!cartItem) {
    throw ApiError.notFound('Không tìm thấy sản phẩm trong giỏ hàng');
  }


  const product = cartItem.product;
  if (!product.is_approved) {
    throw ApiError.badRequest('Sản phẩm này hiện không còn bán');
  }

  if (quantity > product.stock) {
    throw ApiError.badRequest(
      `Không đủ hàng. Chỉ còn ${product.stock} sản phẩm trong kho`
    );
  }

  cartItem.quantity = quantity;
  await cartItem.save();

  return cartItem;
};

const removeCartItem = async (cartItemId, userId) => {
  const cartItem = await Cart.findOne({
    where: { id: cartItemId, user_id: userId },
  });

  if (!cartItem) {
    throw ApiError.notFound('Không tìm thấy sản phẩm trong giỏ hàng');
  }

  await cartItem.destroy();
};

const clearCart = async (userId, cartItemIds = null, transaction = null) => {
  const where = { user_id: userId };
  if (cartItemIds && cartItemIds.length > 0) {
    where.id = cartItemIds;
  }

  await Cart.destroy({ where, transaction });
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
