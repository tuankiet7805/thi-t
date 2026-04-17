const Joi = require('joi');

const createCategory = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).trim().required().messages({
      'string.min': 'Tên danh mục phải có ít nhất 2 ký tự',
      'string.max': 'Tên danh mục không được vượt quá 100 ký tự',
      'any.required': 'Tên danh mục là bắt buộc',
    }),
    description: Joi.string().max(1000).trim().optional().allow('', null).messages({
      'string.max': 'Mô tả không được vượt quá 1000 ký tự',
    }),
  }),
};

const updateCategory = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'number.base': 'ID danh mục phải là số',
      'any.required': 'ID danh mục là bắt buộc',
    }),
  }),
  body: Joi.object({
    name: Joi.string().min(2).max(100).trim().optional().messages({
      'string.min': 'Tên danh mục phải có ít nhất 2 ký tự',
      'string.max': 'Tên danh mục không được vượt quá 100 ký tự',
    }),
    description: Joi.string().max(1000).trim().optional().allow('', null).messages({
      'string.max': 'Mô tả không được vượt quá 1000 ký tự',
    }),
  }).min(1).messages({
    'object.min': 'Phải cung cấp ít nhất một trường để cập nhật',
  }),
};

const categoryId = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'number.base': 'ID danh mục phải là số',
      'any.required': 'ID danh mục là bắt buộc',
    }),
  }),
};

module.exports = { createCategory, updateCategory, categoryId };
