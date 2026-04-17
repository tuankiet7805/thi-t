require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const bcrypt = require('bcryptjs');
const { sequelize, connectDatabase } = require('../config/database');
const { logger } = require('../utils/logger');

const { User, Category, Product } = require('../models/index');

const DEFAULT_PASSWORD = 'Admin123';  

const SEED_USERS = [
  {
    full_name:          'Admin AIShop',
    email:              'admin@aishop.com',
    phone:              '0900000001',
    role:               'admin',
    is_active:          true,
    is_email_verified:  true,
  },
  {
    full_name:          'Seller Demo',
    email:              'seller@aishop.com',
    phone:              '0900000002',
    role:               'seller',
    is_active:          true,
    is_email_verified:  true,
  },
  {
    full_name:          'Seller 2 Demo',
    email:              'seller2@aishop.com',
    phone:              '0900000004',
    role:               'seller',
    is_active:          true,
    is_email_verified:  true,
  },
  {
    full_name:          'Customer Demo',
    email:              'customer@aishop.com',
    phone:              '0900000003',
    role:               'customer',
    is_active:          true,
    is_email_verified:  true,
  },
  {
    full_name:          'Shipper Demo',
    email:              'shipper@aishop.com',
    phone:              '0900000005',
    role:               'shipper',
    is_active:          true,
    is_email_verified:  true,
  },
];

const SEED_CATEGORIES = [
  { name: 'Điện thoại',        description: 'Smartphone, điện thoại thông minh các loại' },
  { name: 'Laptop & Máy tính', description: 'Laptop, PC, máy tính bảng và phụ kiện' },
  { name: 'Thời trang',        description: 'Quần áo, giày dép, phụ kiện thời trang' },
  { name: 'Gia dụng',          description: 'Đồ gia dụng, thiết bị nhà bếp, nội thất' },
  { name: 'Sách & Văn phòng',  description: 'Sách, văn phòng phẩm, đồ dùng học tập' },
  { name: 'Thể thao & Dã ngoại', description: 'Dụng cụ thể thao, đồ tập gym, outdoor' },
];

const SEED_PRODUCTS_TEMPLATE = [

  {
    name:        'iPhone 15 Pro Max 256GB',
    description: 'Chip A17 Pro mạnh mẽ, camera 48MP, màn hình Super Retina XDR 6.7 inch',
    price:       34990000,
    stock:       50,
    categoryIdx: 0,
    sellerIdx:   0, 
  },
  {
    name:        'Samsung Galaxy S24 Ultra',
    description: 'Màn hình Dynamic AMOLED 2X, bút S Pen, camera 200MP',
    price:       31990000,
    stock:       30,
    categoryIdx: 0,
    sellerIdx:   0,
  },
  {
    name:        'Xiaomi Redmi Note 13 Pro',
    description: 'Camera 200MP, sạc nhanh 67W, pin 5000mAh, giá tầm trung',
    price:       7490000,
    stock:       100,
    categoryIdx: 0,
    sellerIdx:   1, 
  },

  {
    name:        'MacBook Air M3 13 inch',
    description: 'Chip M3 siêu mạnh, pin 18 giờ, màn hình Liquid Retina, 8GB RAM 256GB SSD',
    price:       28990000,
    stock:       20,
    categoryIdx: 1,
    sellerIdx:   0,
  },
  {
    name:        'ASUS ROG Zephyrus G14',
    description: 'AMD Ryzen 9, RTX 4060, RAM 16GB, màn hình OLED 144Hz gaming',
    price:       38500000,
    stock:       15,
    categoryIdx: 1,
    sellerIdx:   1,
  },

  {
    name:        'Áo polo nam Lacoste Classic Fit',
    description: 'Chất liệu piqué cotton 100%, form Regular, nhiều màu sắc',
    price:       1890000,
    stock:       200,
    categoryIdx: 2,
    sellerIdx:   0,
  },
  {
    name:        'Giày Nike Air Max 270',
    description: 'Đế Air Max 270 độ cao, thiết kế đẹp, thích hợp đi bộ và thể thao nhẹ',
    price:       3290000,
    stock:       80,
    categoryIdx: 2,
    sellerIdx:   1,
  },

  {
    name:        'Nồi chiên không dầu Philips HD9252',
    description: 'Công suất 1400W, dung tích 4.1L, hẹn giờ 30 phút, ít dầu hơn 90%',
    price:       2990000,
    stock:       60,
    categoryIdx: 3,
    sellerIdx:   0,
  },

  {
    name:        'Đắc Nhân Tâm - Dale Carnegie',
    description: 'Cuốn sách bán chạy nhất mọi thời đại về nghệ thuật giao tiếp và ứng xử',
    price:       110000,
    stock:       500,
    categoryIdx: 4,
    sellerIdx:   1,
  },

  {
    name:        'Tạ đôi điều chỉnh được 30kg',
    description: 'Tạ điều chỉnh 2.5kg - 30kg, thiết kế compact, thép đúc chắc chắn',
    price:       1250000,
    stock:       40,
    categoryIdx: 5,
    sellerIdx:   0,
  },
];

const seedUsers = async () => {
  logger.info('  👤 Đang seed Users...');

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);

  const results = [];
  for (const userData of SEED_USERS) {
    const [user, created] = await User.findOrCreate({
      where: { email: userData.email },
      defaults: { ...userData, password_hash: passwordHash },
    });
    results.push(user);
    if (created) {
      logger.info(`     ✅ Tạo mới: [${user.role}] ${user.email}`);
    } else {
      logger.info(`     ⏭️  Đã tồn tại: [${user.role}] ${user.email}`);
    }
  }

  return results;
};

const seedCategories = async () => {
  logger.info('  📦 Đang seed Categories...');

  const results = [];
  for (const catData of SEED_CATEGORIES) {
    const [category, created] = await Category.findOrCreate({
      where: { name: catData.name },
      defaults: catData,
    });
    results.push(category);
    if (created) {
      logger.info(`     ✅ Tạo mới: ${category.name}`);
    } else {
      logger.info(`     ⏭️  Đã tồn tại: ${category.name}`);
    }
  }

  return results;
};

const seedProducts = async (users, categories) => {
  logger.info('  🛍️  Đang seed Products...');


  const sellers = users.filter((u) => u.role === 'seller');

  let created = 0;
  let skipped = 0;

  for (const tmpl of SEED_PRODUCTS_TEMPLATE) {
    const seller = sellers[tmpl.sellerIdx] || sellers[0];
    const category = categories[tmpl.categoryIdx];

    if (!seller || !category) {
      logger.warn(`     ⚠️  Bỏ qua sản phẩm "${tmpl.name}": thiếu seller/category`);
      continue;
    }

    const [, wasCreated] = await Product.findOrCreate({
      where: { name: tmpl.name, seller_id: seller.id },
      defaults: {
        name:         tmpl.name,
        description:  tmpl.description,
        price:        tmpl.price,
        stock:        tmpl.stock,
        seller_id:    seller.id,
        category_id:  category.id,
        is_approved:  true, 
        image_url:    null,
      },
    });

    if (wasCreated) {
      logger.info(`     ✅ Tạo mới: "${tmpl.name}" (${category.name} - ${seller.full_name})`);
      created++;
    } else {
      skipped++;
    }
  }

  if (skipped > 0) {
    logger.info(`     ⏭️  Bỏ qua ${skipped} sản phẩm đã tồn tại`);
  }

  logger.info(`     📊 Tổng: ${created} sản phẩm mới, ${skipped} đã có sẵn`);
};

const seed = async (closeConnection = true) => {

  if (process.env.NODE_ENV === 'production') {
    logger.warn('⚠️  Bỏ qua seed: production environment');
    return;
  }

  logger.info('🌱 Bắt đầu seed dữ liệu mẫu...');
  logger.info(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`   Default password: "${DEFAULT_PASSWORD}"`);
  logger.info('');

  try {

    const users      = await seedUsers();
    const categories = await seedCategories();
    await seedProducts(users, categories);

    logger.info('');
    logger.info('✅ Seed hoàn tất! Tài khoản test:');
    logger.info('   ┌─────────────────────────────────────────────┐');
    logger.info('   │ Role     │ Email                │ Password   │');
    logger.info('   ├─────────────────────────────────────────────┤');
    logger.info('   │ admin    │ admin@aishop.com     │ Admin123   │');
    logger.info('   │ seller   │ seller@aishop.com    │ Admin123   │');
    logger.info('   │ seller   │ seller2@aishop.com   │ Admin123   │');
    logger.info('   │ customer │ customer@aishop.com  │ Admin123   │');
    logger.info('   │ shipper  │ shipper@aishop.com   │ Admin123   │');
    logger.info('   └─────────────────────────────────────────────┘');

  } catch (error) {
    logger.error('❌ Seed thất bại:', error.message);
    if (closeConnection) process.exit(1);
    else throw error;
  } finally {
    if (closeConnection) {
      await sequelize.close();
      process.exit(0);
    }
  }
};

if (require.main === module) {
  (async () => {
    await connectDatabase();
    await seed(true); 
  })();
}

module.exports = { seed };
