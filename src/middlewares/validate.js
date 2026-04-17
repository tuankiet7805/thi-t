const { StatusCodes } = require('http-status-codes');
const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {

  const validationTargets = {};

  if (schema.body) validationTargets.body = req.body;
  if (schema.query) validationTargets.query = req.query;
  if (schema.params) validationTargets.params = req.params;


  const errors = [];

  for (const [key, joiSchema] of Object.entries(schema)) {
    if (!['body', 'query', 'params'].includes(key)) continue;

    const { error, value } = joiSchema.validate(req[key], {
      abortEarly: false,    
      stripUnknown: true,   
      allowUnknown: false,  
    });

    if (error) {

      errors.push(
        ...error.details.map((detail) => ({
          field: detail.path.join('.'),
          message: detail.message.replace(/['"]/g, ''), // Xóa dấu nháy khỏi message của Joi
        }))
      );
    } else {
      // Gán lại giá trị đã được Joi xử lý (type coercion, defaults...)
      req[key] = value;
    }
  }

  // Nếu có lỗi, throw ApiError với chi tiết
  if (errors.length > 0) {
    const err = new ApiError(
      StatusCodes.UNPROCESSABLE_ENTITY,
      'Dữ liệu đầu vào không hợp lệ'
    );
    err.errors = errors;
    return next(err);
  }

  return next();
};

module.exports = validate;
