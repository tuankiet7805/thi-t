const Joi = require('joi');
const { PAYMENT_METHODS, ORDER_STATUSES } = require('../models/Order');

const PHONE_REGEX = /^(0|\+84)[3-9][0-9]{8}$/;

const checkout = {
  body: Joi.object({

    cart_item_ids: Joi.array()
      .items(Joi.number().integer().positive())
      .min(1)
      .optional()
      .messages({
        'array.min': 'Phải chọn ít nhất 1 sản phẩm',
      }),

    shipping_address: Joi.string().min(10).max(500).trim().required().messages({
      'string.min': 'Địa chỉ giao hàng quá ngắn (ít nhất 10 ký tự)',
      'any.required': 'Địa chỉ giao hàng là bắt buộc',
    }),

    shipping_phone: Joi.string().pattern(PHONE_REGEX).required().messages({
      'string.pattern.base': 'Số điện thoại nhận hàng không đúng định dạng',
      'any.required': 'Số điện thoại nhận hàng là bắt buộc',
    }),

    payment_method: Joi.string()
      .valid(...PAYMENT_METHODS)
      .default('cod')
      .messages({
        'any.only': `Phương thức thanh toán không hợp lệ. Chọn một trong: ${PAYMENT_METHODS.join(', ')}`,
      }),

    note: Joi.string().max(500).trim().optional().allow('', null).messages({
      'string.max': 'Ghi chú không được vượt quá 500 ký tự',
    }),


    shipping_fee: Joi.number().min(0).default(0).messages({
      'number.min': 'Phí vận chuyển không được âm',
    }),
  }),
};

const getOrders = {
  query: Joi.object({
    page:   Joi.number().integer().min(1).default(1),
    limit:  Joi.number().integer().min(1).max(50).default(10),
    status: Joi.string().valid(...ORDER_STATUSES).optional(),

    user_id: Joi.number().integer().positive().optional(),

    sort_by: Joi.string().valid('newest', 'oldest', 'total_asc', 'total_desc').default('newest'),
  }),
};

const orderId = {
  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'any.required': 'ID đơn hàng là bắt buộc',
    }),
  }),
};

const updateStatus = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    status: Joi.string().valid(...ORDER_STATUSES).required().messages({
      'any.only': `Trạng thái không hợp lệ. Các trạng thái hợp lệ: ${ORDER_STATUSES.join(', ')}`,
      'any.required': 'Trạng thái mới là bắt buộc',
    }),
    note: Joi.string().max(500).optional().allow('', null)
      .description('Ghi chú khi cập nhật trạng thái (admin/seller)'),
  }),
};

module.exports = { checkout, getOrders, orderId, updateStatus };
