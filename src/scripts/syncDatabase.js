require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const { sequelize, connectDatabase } = require('../config/database');
const { logger } = require('../utils/logger');

require('../models/index');

const syncDatabase = async () => {
  try {
    logger.info('⏳ Đang kết nối database...');
    await connectDatabase();

    logger.info('⏳ Đang sync models với database...');


    const syncOptions = process.env.NODE_ENV === 'production'
      ? { force: false }    
      : { alter: false };   

    await sequelize.sync(syncOptions);

    logger.info('✅ Database sync thành công!');


    const [tables] = await sequelize.query('SHOW TABLES');
    logger.info('📋 Các bảng trong database:');
    tables.forEach((table) => {
      const tableName = Object.values(table)[0];
      logger.info(`   - ${tableName}`);
    });

  } catch (error) {
    logger.error('❌ Database sync thất bại:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    logger.info('👋 Đã đóng kết nối database');
    process.exit(0);
  }
};

syncDatabase();
