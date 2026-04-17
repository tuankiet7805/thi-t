require('dotenv').config();

const http = require('http');
const app = require('./app');
const { connectDatabase, sequelize } = require('./config/database');
const { logger } = require('./utils/logger');
const config = require('./config');
const { seed } = require('./scripts/seedDatabase'); 

const startServer = async () => {
  try {

    logger.info('⏳ Đang kết nối MySQL database...');
    await connectDatabase();




    if (config.server.isDev) {
      await sequelize.sync({ alter: false }); 
      logger.info('✅ Sequelize synced với database');




      await seed(false); 
    }


    const server = http.createServer(app);










    const PORT = config.server.port;

    server.listen(PORT, () => {
      logger.info('');
      logger.info('🚀 ================================================');
      logger.info(`🛒  AIShop Backend API đang chạy!`);
      logger.info(`🌐  URL:     http://localhost:${PORT}`);
      logger.info(`📡  API:     http://localhost:${PORT}${config.server.apiPrefix}`);
      logger.info(`📖  Swagger: http://localhost:${PORT}/api-docs`);
      logger.info(`🔍  Health:  http://localhost:${PORT}${config.server.apiPrefix}/health`);
      logger.info(`🌍  Môi trường: ${config.server.nodeEnv.toUpperCase()}`);
      logger.info('🚀 ================================================');
      logger.info('');
    });






    const gracefulShutdown = async (signal) => {
      logger.info(`\n⚡ Nhận tín hiệu ${signal}. Đang tắt server...`);


      server.close(async () => {
        logger.info('✅ HTTP server đã đóng');


        try {
          await sequelize.close();
          logger.info('✅ Database connection đã đóng');
        } catch (err) {
          logger.error('❌ Lỗi khi đóng database:', err);
        }

        logger.info('👋 Server tắt gracefully. Tạm biệt!');
        process.exit(0);
      });


      setTimeout(() => {
        logger.error('⚠️  Graceful shutdown timeout. Force exit!');
        process.exit(1);
      }, 10000);
    };


    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));


    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('❌ Server khởi động thất bại:', error);
    process.exit(1);
  }
};

process.on('uncaughtException', (error) => {
  logger.error('💥 Uncaught Exception (lỗi không catch được):', error);
  process.exit(1); 
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('💥 Unhandled Promise Rejection:', { reason, promise });
  process.exit(1);
});

startServer();
