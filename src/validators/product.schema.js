const Joi = require('joi');

const createProduct = {
  body: Joi.object({
    name: Joi.string().min(2).max(200).trim().required().messages({
      'string.min': 'Tên sản phẩm phải có ít nhất 2 ký tự',
      'string.max': 'Tên sản phẩm không được vượt quá 200 ký tự',
      'any.required': 'Tên sản phẩm là bắt buộc',
    }),
    description: Joi.string().max(5000).trim().optional().allow('', null).messages({
      'string.max': 'Mô tả không được vượt quá 5000 ký tự',
    }),
    price: Joi.number().min(0).precision(2).required().messages({
      'number.base': 'Giá phải là số',
      'number.min': 'Giá không được âm',
      'any.required': 'Giá sản phẩm là bắt buộc',
    }),
    stock: Joi.number().integer().min(0).default(0).messages({
      'number.base': 'Số lượng phải là số nguyên',
      'number.min': 'Số lượng không được âm',
    }),
    category_id: Joi.number().integer().positive().required().messages({
      'number.base': 'Danh mục phải là số',
      'any.required': 'Danh mục sản phẩm là bắt buộc',
    }),
  }),
};

const updateProduct = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID sản phẩm là bắt buộc',
    }),
  }),
  body: Joi.object({
    name: Joi.string().min(2).max(200).trim().optional().messages({
      'string.min': 'Tên sản phẩm phải có ít nhất 2 ký tự',
      'string.max': 'Tên sản phẩm không được vượt quá 200 ký tự',
    }),
    description: Joi.string().max(5000).trim().optional().allow('', null),
    price: Joi.number().min(0).precision(2).optional().messages({
      'number.min': 'Giá không được âm',
    }),
    stock: Joi.number().integer().min(0).optional().messages({
      'number.min': 'Số lượng không được âm',
    }),
    category_id: Joi.number().integer().positive().optional(),
  }).min(1).messages({
    'object.min': 'Phải cung cấp ít nhất một trường để cập nhật',
  }),
};

const approveProduct = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    is_approved: Joi.boolean().required().messages({
      'boolean.base': 'Trạng thái duyệt phải là true hoặc false',
      'any.required': 'Trạng thái duyệt là bắt buộc',
    }),
  }),
};

const getProducts = {
  query: Joi.object({

    page: Joi.number().integer().min(1).default(1).messages({
      'number.min': 'Trang phải ≥ 1',
    }),
    limit: Joi.number().integer().min(1).max(100).default(12).messages({
      'number.max': 'Số sản phẩm mỗi trang tối đa 100',
    }),


    search: Joi.string().max(200).trim().optional().allow(''),


    category_id: Joi.number().integer().positive().optional(),
    min_price: Joi.number().min(0).optional().messages({
      'number.min': 'Giá tối thiểu không được âm',
    }),
    max_price: Joi.number().min(0).optional().messages({
      'number.min': 'Giá tối đa không được âm',
    }),


    sort_by: Joi.string()
      .valid('price_asc', 'price_desc', 'newest', 'oldest', 'name_asc')
      .default('newest')
      .optional(),


    is_approved: Joi.boolean().optional(),


    seller_id: Joi.number().integer().positive().optional(),
  }),
};

const productId = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID sản phẩm là bắt buộc',
    }),
  }),
};

module.exports = {
  createProduct,
  updateProduct,
  approveProduct,
  getProducts,
  productId,
};
