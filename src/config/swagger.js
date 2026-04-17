const swaggerJsdoc = require('swagger-jsdoc');
const config = require('./index');

const PORT = config.server.port;

const swaggerDefinition = {
  openapi: '3.0.0',


  info: {
    title: '🛒 AIShop Backend API',
    version: '1.0.0',
    description: `
## Hệ thống API cho ứng dụng thương mại điện tử AIShop

**Tech Stack:** Node.js · Express.js · Sequelize · MySQL

### Cách xác thực
1. Đăng nhập qua \`POST /api/v1/auth/login\`
2. Copy \`accessToken\` từ response
3. Click nút **Authorize** (🔒) ở góc trên phải
4. Nhập: \`Bearer <accessToken>\`

### Tài khoản test mặc định (password: **Admin123**)
| Role     | Email                   |
|----------|-------------------------|
| admin    | admin@aishop.com        |
| seller   | seller@aishop.com       |
| seller   | seller2@aishop.com      |
| customer | customer@aishop.com     |
| shipper  | shipper@aishop.com      |
    `,
    contact: {
      name: 'AIShop Team',
      email: 'dev@aishop.com',
    },
    license: {
      name: 'ISC',
    },
  },


  servers: [
    {
      url: `http://localhost:${PORT}/api/v1`,
      description: '🔧 Development Server',
    },
    {
      url: 'https://api.aishop.com/api/v1',
      description: '🚀 Production Server',
    },
  ],


  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access Token từ /auth/login hoặc /auth/verify-otp (hết hạn sau 15 phút)',
      },
    },


    schemas: {

      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          statusCode: { type: 'integer', example: 200 },
          message: { type: 'string', example: 'Thao tác thành công' },
          data: { type: 'object', nullable: true },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          statusCode: { type: 'integer', example: 400 },
          message: { type: 'string', example: 'Dữ liệu không hợp lệ' },
          errors: {
            type: 'array',
            items: { type: 'string' },
            example: ['Email không đúng định dạng'],
          },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          total:       { type: 'integer', example: 100 },
          page:        { type: 'integer', example: 1 },
          limit:       { type: 'integer', example: 12 },
          totalPages:  { type: 'integer', example: 9 },
          hasNext:     { type: 'boolean', example: true },
          hasPrev:     { type: 'boolean', example: false },
        },
      },


      User: {
        type: 'object',
        properties: {
          id:       { type: 'integer', example: 1 },
          full_name:{ type: 'string',  example: 'Nguyen Van A' },
          email:    { type: 'string',  format: 'email', example: 'user@example.com' },
          phone:    { type: 'string',  example: '0912345678' },
          role:     { type: 'string',  enum: ['customer','seller','admin','shipper'], example: 'customer' },
          avatar_url: { type: 'string', nullable: true, example: '/uploads/avatars/abc.jpg' },
          is_active:  { type: 'boolean', example: true },
          is_email_verified: { type: 'boolean', example: true },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      TokenPair: {
        type: 'object',
        properties: {
          accessToken:  { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          expiresIn:    { type: 'string', example: '15m' },
        },
      },


      Category: {
        type: 'object',
        properties: {
          id:            { type: 'integer', example: 1 },
          name:          { type: 'string',  example: 'Điện thoại' },
          description:   { type: 'string',  example: 'Smartphone, điện thoại thông minh' },
          product_count: { type: 'integer', example: 5, description: 'Số sản phẩm đã duyệt trong danh mục' },
          created_at:    { type: 'string',  format: 'date-time' },
        },
      },


      Product: {
        type: 'object',
        properties: {
          id:          { type: 'integer', example: 1 },
          name:        { type: 'string',  example: 'iPhone 15 Pro Max' },
          image_url:   { type: 'string',  nullable: true, example: '/uploads/products/uuid.jpg' },
          description: { type: 'string',  nullable: true },
          price:       { type: 'number',  format: 'float', example: 34990000 },
          stock:       { type: 'integer', example: 50 },
          is_approved: { type: 'boolean', example: true },
          seller_id:   { type: 'integer', example: 2 },
          category_id: { type: 'integer', example: 1 },
          category: { '$ref': '#/components/schemas/Category' },
          seller:   {
            type: 'object',
            properties: {
              id:        { type: 'integer', example: 2 },
              full_name: { type: 'string',  example: 'Seller Demo' },
              email:     { type: 'string',  example: 'seller@aishop.com' },
            },
          },
          created_at: { type: 'string', format: 'date-time' },
        },
      },


      CartItem: {
        type: 'object',
        properties: {
          id:            { type: 'integer', example: 1 },
          user_id:       { type: 'integer', example: 3 },
          product_id:    { type: 'integer', example: 1 },
          quantity:      { type: 'integer', example: 2 },
          subtotal:      { type: 'number',  example: 69980000 },
          is_available:  { type: 'boolean', example: true, description: 'Sản phẩm còn available và đủ stock' },
          product: { '$ref': '#/components/schemas/Product' },
        },
      },
      CartSummary: {
        type: 'object',
        properties: {
          total_items:             { type: 'integer', example: 3 },
          total_amount:            { type: 'number',  example: 69980000 },
          item_count:              { type: 'integer', example: 2 },
          has_unavailable_items:   { type: 'boolean', example: false },
        },
      },


      OrderItem: {
        type: 'object',
        properties: {
          id:         { type: 'integer', example: 1 },
          order_id:   { type: 'integer', example: 1 },
          product_id: { type: 'integer', example: 1 },
          quantity:   { type: 'integer', example: 2 },
          unit_price: { type: 'number',  example: 34990000, description: 'Giá TẠI THỜI ĐIỂM đặt hàng (snapshot)' },
          product: {
            type: 'object',
            properties: {
              id:        { type: 'integer' },
              name:      { type: 'string' },
              image_url: { type: 'string', nullable: true },
            },
          },
        },
      },
      Order: {
        type: 'object',
        properties: {
          id:               { type: 'integer',  example: 1 },
          user_id:          { type: 'integer',  example: 3 },
          seller_id:        { type: 'integer',  example: 2 },
          total_amount:     { type: 'number',   example: 69980000 },
          shipping_fee:     { type: 'number',   example: 30000 },
          payment_method:   { type: 'string',   enum: ['cod','bank_transfer','momo','vnpay'], example: 'cod' },
          shipping_address: { type: 'string',   example: 'Số 1 Lê Lợi, Q1, TP.HCM' },
          shipping_phone:   { type: 'string',   example: '0912345678' },
          note:             { type: 'string',   nullable: true },
          status:           { type: 'string',   enum: ['pending','processing','shipping','delivered','cancelled'], example: 'pending' },
          items:            { type: 'array',    items: { '$ref': '#/components/schemas/OrderItem' } },
          customer:         { '$ref': '#/components/schemas/User' },
          seller:           { '$ref': '#/components/schemas/User' },
          created_at:       { type: 'string',   format: 'date-time' },
        },
      },
    },


    responses: {
      Unauthorized: {
        description: '401 - Chưa đăng nhập hoặc token hết hạn',
        content: {
          'application/json': {
            schema: { '$ref': '#/components/schemas/ErrorResponse' },
            example: { success: false, statusCode: 401, message: 'Bạn chưa đăng nhập' },
          },
        },
      },
      Forbidden: {
        description: '403 - Không có quyền truy cập',
        content: {
          'application/json': {
            schema: { '$ref': '#/components/schemas/ErrorResponse' },
            example: { success: false, statusCode: 403, message: 'Quyền truy cập bị từ chối. Yêu cầu role: admin' },
          },
        },
      },
      NotFound: {
        description: '404 - Không tìm thấy',
        content: {
          'application/json': {
            schema: { '$ref': '#/components/schemas/ErrorResponse' },
          },
        },
      },
      ValidationError: {
        description: '422 - Dữ liệu không hợp lệ',
        content: {
          'application/json': {
            schema: { '$ref': '#/components/schemas/ErrorResponse' },
          },
        },
      },
    },


    parameters: {
      PageParam: {
        name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 },
        description: 'Trang hiện tại',
      },
      LimitParam: {
        name: 'limit', in: 'query', schema: { type: 'integer', default: 12, minimum: 1, maximum: 100 },
        description: 'Số bản ghi mỗi trang',
      },
    },
  },


  tags: [
    { name: '🔐 Auth',     description: 'Đăng ký, đăng nhập, quản lý token' },
    { name: '📦 Category', description: 'Quản lý danh mục sản phẩm' },
    { name: '🛍️ Product',  description: 'Quản lý sản phẩm, upload hình ảnh' },
    { name: '🛒 Cart',     description: 'Giỏ hàng của khách hàng' },
    { name: '📋 Order',    description: 'Đặt hàng, theo dõi đơn hàng' },
    { name: '❤️ Health',   description: 'Kiểm tra trạng thái server' },
  ],
};

const swaggerOptions = {
  swaggerDefinition,

  apis: [
    `${__dirname}/../routes/*.js`,
    `${__dirname}/../routes/index.js`,
  ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

module.exports = swaggerSpec;
