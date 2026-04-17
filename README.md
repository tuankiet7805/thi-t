# 🛒 AIShop Backend API

> **Node.js · Express.js · Sequelize · MySQL** — RESTful API cho hệ thống thương mại điện tử đa seller

[![Node](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express.js-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://mysql.com)
[![Sequelize](https://img.shields.io/badge/Sequelize-6-52B0E7?logo=sequelize&logoColor=white)](https://sequelize.org)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI_3.0-85EA2D?logo=swagger&logoColor=black)](http://localhost:5000/api-docs)

---

## ✨ Tính năng

| Module | Chức năng |
|--------|-----------|
| 🔐 **Auth** | Đăng ký (OTP), Đăng nhập (JWT), Refresh Token, Quên/Đổi mật khẩu |
| 📦 **Category** | CRUD danh mục (Admin), danh sách công khai |
| 🛍️ **Product** | CRUD sản phẩm (Seller), duyệt (Admin), tìm kiếm/lọc, upload ảnh |
| 🛒 **Cart** | Thêm/Sửa/Xóa, upsert quantity, kiểm tra tồn kho |
| 📋 **Order** | Checkout atomic (transaction), State Machine trạng thái, hoàn stock |
| 📖 **Swagger UI** | Tài liệu API tương tác tại `/api-docs` |

---

## 🚀 Bắt đầu nhanh

### Yêu cầu hệ thống

- **Node.js** `>= 18.0.0`
- **MySQL** `>= 8.0`
- **npm** `>= 9`

---

### Bước 1 — Clone repository

```bash
git clone https://github.com/DucTrinh244/TUANKIET_CODER.git
cd TUANKIET_CODER/aishop-backend
```

---

### Bước 2 — Cài đặt dependencies

```bash
npm install
```

---

### Bước 3 — Cấu hình môi trường

```bash
# Copy file mẫu
cp .env.example .env
```

Mở file `.env` và chỉnh sửa các giá trị bắt buộc:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=aishop_db
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD   # ← Đổi thành password MySQL của bạn

# JWT Secrets (đổi thành chuỗi ngẫu nhiên dài ≥ 32 ký tự)
JWT_ACCESS_SECRET=change_this_to_a_long_random_string_32chars
JWT_REFRESH_SECRET=change_this_to_another_long_random_string_32chars
```

> **Ghi chú:** Email OTP hiện đang log ra console — không cần cấu hình SMTP để chạy local.

---

### Bước 4 — Tạo MySQL Database

Đăng nhập MySQL và chạy:

```sql
CREATE DATABASE aishop_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Hoặc dùng lệnh CLI:

```bash
mysql -u root -p -e "CREATE DATABASE aishop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

---

### Bước 5 — Tạo bảng trong DB

```bash
npm run db:sync
```

> Lệnh này dùng Sequelize để tự động tạo tất cả bảng trong `aishop_db`.

---

### Bước 6 — Chạy server

```bash
npm run dev
```

Kết quả khi thành công:

```
✅ Database connected: aishop_db@localhost:3306
✅ Sequelize synced với database
🌱 Bắt đầu seed dữ liệu mẫu...
✅ Seed hoàn tất!
🚀 ================================================
🛒  AIShop Backend API đang chạy!
🌐  URL:     http://localhost:5000
📡  API:     http://localhost:5000/api/v1
📖  Swagger: http://localhost:5000/api-docs
🔍  Health:  http://localhost:5000/api/v1/health
🌍  Môi trường: DEVELOPMENT
🚀 ================================================
```

> **Lưu ý:** `npm run dev` tự động seed dữ liệu mẫu khi khởi động — không cần thao tác thủ công thêm.

---

## 📖 Tài liệu API (Swagger)

Truy cập **http://localhost:5000/api-docs** sau khi chạy server.

### Cách xác thực trong Swagger

1. Mở **http://localhost:5000/api-docs**
2. Gọi `POST /auth/login` với tài khoản bên dưới
3. Copy `accessToken` từ response
4. Click nút **🔒 Authorize** (góc trên phải)
5. Nhập: `Bearer <accessToken>` → **Authorize**
6. Test bất kỳ endpoint

---

## 🔑 Tài khoản test mặc định

> Password tất cả tài khoản: **`Admin123`**

| Role | Email | Quyền chính |
|------|-------|------------|
| `admin` | admin@aishop.com | Toàn quyền |
| `seller` | seller@aishop.com | Tạo/quản lý sản phẩm |
| `seller` | seller2@aishop.com | Tạo/quản lý sản phẩm |
| `customer` | customer@aishop.com | Mua hàng, đặt đơn |
| `shipper` | shipper@aishop.com | Xác nhận giao hàng |

---

## 📡 API Endpoints

### 🔐 Auth
| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/api/v1/auth/register` | Đăng ký tài khoản | ❌ |
| POST | `/api/v1/auth/verify-otp` | Xác thực OTP → tạo user | ❌ |
| POST | `/api/v1/auth/resend-otp` | Gửi lại OTP | ❌ |
| POST | `/api/v1/auth/login` | Đăng nhập | ❌ |
| POST | `/api/v1/auth/refresh-token` | Làm mới access token | ❌ |
| POST | `/api/v1/auth/forgot-password` | Quên mật khẩu | ❌ |
| POST | `/api/v1/auth/reset-password` | Đặt lại mật khẩu | ❌ |
| GET | `/api/v1/auth/me` | Thông tin tài khoản | ✅ |
| POST | `/api/v1/auth/logout` | Đăng xuất | ✅ |
| PUT | `/api/v1/auth/change-password` | Đổi mật khẩu | ✅ |

### 📦 Category
| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/api/v1/categories` | Danh sách danh mục | ❌ |
| GET | `/api/v1/categories/:id` | Chi tiết danh mục | ❌ |
| POST | `/api/v1/categories` | Tạo danh mục | Admin |
| PUT | `/api/v1/categories/:id` | Sửa danh mục | Admin |
| DELETE | `/api/v1/categories/:id` | Xóa danh mục | Admin |

### 🛍️ Product
| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/api/v1/products` | Danh sách sản phẩm | ❌ |
| GET | `/api/v1/products/:id` | Chi tiết sản phẩm | ❌ |
| GET | `/api/v1/products/my` | SP của tôi | Seller |
| POST | `/api/v1/products` | Tạo sản phẩm | Seller |
| PUT | `/api/v1/products/:id` | Sửa sản phẩm | Seller |
| DELETE | `/api/v1/products/:id` | Xóa sản phẩm | Seller |
| PATCH | `/api/v1/products/:id/approve` | Duyệt sản phẩm | Admin |

### 🛒 Cart
| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/api/v1/cart` | Xem giỏ hàng | Customer |
| POST | `/api/v1/cart` | Thêm vào giỏ | Customer |
| PUT | `/api/v1/cart/:id` | Cập nhật số lượng | Customer |
| DELETE | `/api/v1/cart/:id` | Xóa 1 item | Customer |
| DELETE | `/api/v1/cart` | Xóa cả giỏ | Customer |

### 📋 Order
| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/api/v1/orders/checkout` | Đặt hàng (checkout) | Customer |
| GET | `/api/v1/orders/my` | Đơn của tôi | Customer |
| GET | `/api/v1/orders/my/:id` | Chi tiết đơn | Customer |
| GET | `/api/v1/orders/seller` | Đơn bán | Seller |
| GET | `/api/v1/orders/seller/:id` | Chi tiết đơn bán | Seller |
| GET | `/api/v1/orders/admin` | Tất cả đơn | Admin |
| GET | `/api/v1/orders/admin/:id` | Chi tiết đơn (admin) | Admin |
| PATCH | `/api/v1/orders/:id/status` | Cập nhật trạng thái | Role-based |

---

## 🔄 Order State Machine

```
pending ──→ processing ──→ shipping ──→ delivered
   │              │
   └──→ cancelled └──→ cancelled (admin only)
         ↑
   customer (only from pending)
```

| Từ trạng thái | Sang | Ai được phép |
|---------------|------|--------------|
| `pending` | `processing` | Seller, Admin |
| `pending` | `cancelled` | **Customer**, Seller, Admin |
| `processing` | `shipping` | Seller, Admin |
| `processing` | `cancelled` | Admin |
| `shipping` | `delivered` | Shipper, Admin |

> ⚠️ Khi hủy đơn (`cancelled`) từ `pending`/`processing`: **stock tự động được hoàn lại**.

---

## 📁 Cấu trúc thư mục

```
aishop-backend/
├── src/
│   ├── config/          # Cấu hình DB, JWT, Swagger
│   ├── controllers/     # Xử lý request/response
│   ├── middlewares/     # Auth, Validate, ErrorHandler, Upload
│   ├── models/          # Sequelize models + associations
│   ├── routes/          # Express routers + Swagger JSDoc
│   ├── scripts/         # syncDatabase, seedDatabase, testAllApis
│   ├── services/        # Business logic
│   ├── utils/           # Logger, ApiError, ApiResponse
│   ├── validators/      # Joi schemas
│   ├── app.js           # Express app setup
│   └── server.js        # Entry point
├── uploads/             # File ảnh upload (gitignored)
├── logs/                # Log files (gitignored)
├── .env.example         # Mẫu biến môi trường
└── package.json
```

---

## 🛠️ npm Scripts

| Script | Mô tả |
|--------|-------|
| `npm run dev` | Chạy development server (auto-reload + auto-seed) |
| `npm start` | Chạy production server |
| `npm run db:sync` | Tạo/sync bảng trong MySQL |
| `npm run db:seed` | Seed dữ liệu mẫu thủ công |
| `node src/scripts/testAllApis.js` | Chạy bộ test 99 API cases |

---

## ⚙️ Tech Stack

| Layer | Công nghệ |
|-------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js 4 |
| ORM | Sequelize 6 |
| Database | MySQL 8 |
| Authentication | JWT (Access 15m + Refresh 7d) |
| Validation | Joi |
| Logging | Winston + daily-rotate-file |
| Security | Helmet, CORS, Rate Limiting |
| File Upload | Multer |
| API Docs | Swagger UI (OpenAPI 3.0) |

---

## 🐛 Troubleshooting

**Lỗi `ECONNREFUSED` khi kết nối MySQL:**
```
❌ Kiểm tra MySQL đang chạy: services.msc → MySQL80
❌ Kiểm tra DB_HOST, DB_PORT, DB_USER, DB_PASSWORD trong .env
```

**Lỗi `ER_BAD_DB_ERROR: Unknown database 'aishop_db'`:**
```sql
-- Tạo database trước:
CREATE DATABASE aishop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Sau đó chạy: npm run db:sync
```

**OTP không nhận được email:**
```
✅ OTP đang được log ra console của server (tìm dòng "📧 [OTP Email]")
✅ Không cần cấu hình SMTP để test local
```

**Port 5000 bị chiếm:**
```env
# Đổi trong .env
PORT=3001
```

---

## 📝 License

ISC © AIShop Team
# thi-t
