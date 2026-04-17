const Joi = require('joi');

const addToCart = {
  body: Joi.object({
    product_id: Joi.number().integer().positive().required().messages({
      'number.base': 'ID sản phẩm phải là số',
      'any.required': 'ID sản phẩm là bắt buộc',
    }),
    quantity: Joi.number().integer().min(1).max(999).default(1).messages({
      'number.min': 'Số lượng phải ít nhất là 1',
      'number.max': 'Số lượng tối đa là 999',
    }),
  }),
};

const updateCartItem = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID cart item là bắt buộc',
    }),
  }),
  body: Joi.object({
    quantity: Joi.number().integer().min(1).max(999).required().messages({
      'number.min': 'Số lượng phải ít nhất là 1',
      'number.max': 'Số lượng tối đa là 999',
      'any.required': 'Số lượng là bắt buộc',
    }),
  }),
};

const removeCartItem = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID cart item là bắt buộc',
    }),
  }),
};

module.exports = { addToCart, updateCartItem, removeCartItem };
