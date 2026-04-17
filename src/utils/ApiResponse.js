const { StatusCodes } = require('http-status-codes');

class ApiResponse {

  static success(res, statusCode = StatusCodes.OK, message = 'Success', data = null, meta = null) {
    const response = {
      success: true,
      statusCode,
      message,
    };

    if (data !== null && data !== undefined) {
      response.data = data;
    }

    if (meta) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }


  static error(res, statusCode = StatusCodes.INTERNAL_SERVER_ERROR, message = 'Internal Server Error', errors = null) {
    const response = {
      success: false,
      statusCode,
      message,
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }



  static ok(res, message, data, meta) {
    return this.success(res, StatusCodes.OK, message, data, meta);
  }

  static created(res, message, data) {
    return this.success(res, StatusCodes.CREATED, message, data);
  }

  static noContent(res) {
    return res.status(StatusCodes.NO_CONTENT).send();
  }


  static buildPagination(total, page, limit) {
    return {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };
  }
}

module.exports = ApiResponse;
