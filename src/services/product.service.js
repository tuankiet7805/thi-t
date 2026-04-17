const { Op } = require('sequelize');
const { Product, Category, User } = require('../models');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { deleteFile } = require('../middlewares/upload.middleware');

const buildWhereClause = (query, forceWhere = {}) => {
  const where = { ...forceWhere };


  if (query.search) {
    where.name = { [Op.like]: `%${query.search}%` };
  }


  if (query.category_id) {
    where.category_id = query.category_id;
  }


  if (query.min_price !== undefined || query.max_price !== undefined) {
    where.price = {};
    if (query.min_price !== undefined) where.price[Op.gte] = query.min_price;
    if (query.max_price !== undefined) where.price[Op.lte] = query.max_price;
  }


  if (query.is_approved !== undefined) {
    where.is_approved = query.is_approved;
  }

  return where;
};

const buildOrderClause = (sortBy) => {
  const sortMap = {
    price_asc:  [['price', 'ASC']],
    price_desc: [['price', 'DESC']],
    newest:     [['created_at', 'DESC']],
    oldest:     [['created_at', 'ASC']],
    name_asc:   [['name', 'ASC']],
  };
  return sortMap[sortBy] || sortMap.newest;
};

const SELLER_SAFE_ATTRS = ['id', 'full_name', 'email', 'avatar_url'];

const getApprovedProducts = async (query) => {
  const { page = 1, limit = 12, sort_by = 'newest' } = query;
  const offset = (page - 1) * limit;


  const where = buildWhereClause(query, { is_approved: true });
  const order = buildOrderClause(sort_by);

  const { count, rows } = await Product.findAndCountAll({
    where,
    order,
    limit: parseInt(limit),
    offset,
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name'], 
      },
      {
        model: User,
        as: 'seller',
        attributes: SELLER_SAFE_ATTRS,
      },
    ],
    distinct: true, 
  });

  return {
    products: rows,
    pagination: ApiResponse.buildPagination(count, page, limit),
  };
};

const getApprovedProductById = async (id) => {
  const product = await Product.findOne({
    where: { id, is_approved: true },
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: User, as: 'seller', attributes: SELLER_SAFE_ATTRS },
    ],
  });

  if (!product) {
    throw ApiError.notFound('Không tìm thấy sản phẩm');
  }

  return product;
};

const getMyProducts = async (sellerId, query) => {
  const { page = 1, limit = 12, sort_by = 'newest' } = query;
  const offset = (page - 1) * limit;


  const where = buildWhereClause(query, { seller_id: sellerId });
  const order = buildOrderClause(sort_by);

  const { count, rows } = await Product.findAndCountAll({
    where,
    order,
    limit: parseInt(limit),
    offset,
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
    ],
    distinct: true,
  });

  return {
    products: rows,
    pagination: ApiResponse.buildPagination(count, page, limit),
  };
};

const createProduct = async (sellerId, data, imageUrl = null) => {
  const { name, description, price, stock, category_id } = data;


  const category = await Category.findByPk(category_id);
  if (!category) {
    throw ApiError.badRequest(`Danh mục với ID ${category_id} không tồn tại`);
  }

  const product = await Product.create({
    name,
    description: description || null,
    price,
    stock: stock || 0,
    seller_id: sellerId,
    category_id,
    image_url: imageUrl,
    is_approved: false, 
  });


  return Product.findByPk(product.id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
    ],
  });
};

const updateProduct = async (productId, sellerId, data, newImageUrl = null) => {

  const product = await Product.findOne({
    where: { id: productId, seller_id: sellerId },
  });

  if (!product) {
    throw ApiError.notFound(
      'Không tìm thấy sản phẩm hoặc bạn không có quyền chỉnh sửa'
    );
  }


  if (newImageUrl && product.image_url) {
    deleteFile(product.image_url);
  }


  if (data.category_id && data.category_id !== product.category_id) {
    const category = await Category.findByPk(data.category_id);
    if (!category) {
      throw ApiError.badRequest(`Danh mục với ID ${data.category_id} không tồn tại`);
    }
  }


  const updatableFields = ['name', 'description', 'price', 'stock', 'category_id'];
  updatableFields.forEach((field) => {
    if (data[field] !== undefined) {
      product[field] = data[field];
    }
  });

  if (newImageUrl) {
    product.image_url = newImageUrl;
  }




  await product.save();

  return Product.findByPk(product.id, {
    include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
  });
};

const deleteProduct = async (productId, sellerId) => {
  const product = await Product.findOne({
    where: { id: productId, seller_id: sellerId },
  });

  if (!product) {
    throw ApiError.notFound(
      'Không tìm thấy sản phẩm hoặc bạn không có quyền xóa'
    );
  }


  if (product.image_url) {
    deleteFile(product.image_url);
  }

  await product.destroy();
};

const getAllProductsAdmin = async (query) => {
  const { page = 1, limit = 12, sort_by = 'newest' } = query;
  const offset = (page - 1) * limit;


  const where = buildWhereClause(query);
  const order = buildOrderClause(sort_by);

  const { count, rows } = await Product.findAndCountAll({
    where,
    order,
    limit: parseInt(limit),
    offset,
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: User, as: 'seller', attributes: SELLER_SAFE_ATTRS },
    ],
    distinct: true,
  });

  return {
    products: rows,
    pagination: ApiResponse.buildPagination(count, page, limit),
  };
};

const getProductByIdAdmin = async (id) => {
  const product = await Product.findByPk(id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: User, as: 'seller', attributes: SELLER_SAFE_ATTRS },
    ],
  });

  if (!product) {
    throw ApiError.notFound('Không tìm thấy sản phẩm');
  }

  return product;
};

const approveProduct = async (productId, isApproved) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw ApiError.notFound('Không tìm thấy sản phẩm');
  }

  product.is_approved = isApproved;
  await product.save();

  return product;
};

const deleteProductAdmin = async (productId) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw ApiError.notFound('Không tìm thấy sản phẩm');
  }

  if (product.image_url) {
    deleteFile(product.image_url);
  }

  await product.destroy();
};

module.exports = {

  getApprovedProducts,
  getApprovedProductById,

  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,

  getAllProductsAdmin,
  getProductByIdAdmin,
  approveProduct,
  deleteProductAdmin,
};
