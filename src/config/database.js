const { Sequelize } = require('sequelize');
const { logger } = require('../utils/logger');

const {
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_DIALECT,
  DB_POOL_MAX,
  DB_POOL_MIN,
  DB_POOL_ACQUIRE,
  DB_POOL_IDLE,
  NODE_ENV,
} = process.env;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST || 'localhost',
  port: parseInt(DB_PORT) || 3306,
  dialect: DB_DIALECT || 'mysql',


  pool: {
    max: parseInt(DB_POOL_MAX) || 10,     
    min: parseInt(DB_POOL_MIN) || 0,      
    acquire: parseInt(DB_POOL_ACQUIRE) || 30000, 
    idle: parseInt(DB_POOL_IDLE) || 10000,       
  },


  logging: NODE_ENV === 'development'
    ? (msg) => logger.debug(`[Sequelize] ${msg}`)
    : false,


  timezone: '+07:00', 

  define: {

    timestamps: true,

    underscored: true,

    freezeTableName: false,
  },
});

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info(`✅ Database connected: ${DB_NAME}@${DB_HOST}:${DB_PORT}`);
  } catch (error) {
    logger.error(`❌ Database connection failed: ${error.message}`);

    process.exit(1);
  }
};

module.exports = { sequelize, connectDatabase };
