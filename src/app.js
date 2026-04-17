require('dotenv').config(); 

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const config = require('./config');
const { morganStream } = require('./utils/logger');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');
const apiRoutes = require('./routes/index');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'script-src': ["'self'", "'unsafe-inline'"],   
        'img-src':    ["'self'", 'data:', 'https:'],   
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {

      if (!origin) return callback(null, true);

      if (config.cors.origins.includes(origin) || config.server.isDev) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked: Origin ${origin} không được phép`));
    },
    credentials: config.cors.credentials,
    methods: config.cors.methods,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '10mb' }));

app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const morganFormat = config.server.isDev ? 'dev' : 'combined';
app.use(morgan(morganFormat, { stream: morganStream }));

app.use(compression());

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,  
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Quá nhiều yêu cầu, vui lòng thử lại sau',
  },
  skip: (req) => {

    return req.path === '/health';
  },
});

if (config.server.isProd) {
  app.use(limiter);
}

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use(config.server.apiPrefix, apiRoutes);

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {

    customSiteTitle: '🛒 AIShop API Docs',
    customCss: `
      .swagger-ui .topbar { background-color: #1a1a2e; }
      .swagger-ui .topbar-wrapper img { content: url(''); }
      .swagger-ui .topbar-wrapper::before {
        content: '🛒 AIShop Backend API';
        color: white;
        font-size: 1.2rem;
        font-weight: bold;
      }
      .swagger-ui .info .title { color: #2c3e50; }
      .swagger-ui .btn.authorize { background-color: #27ae60; border-color: #27ae60; }
    `,
    swaggerOptions: {
      persistAuthorization: true,   
      displayRequestDuration: true, 
      filter: true,                 
      tryItOutEnabled: true,        
      defaultModelsExpandDepth: 1,
      defaultModelExpandDepth: 1,
    },
  })
);

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🛒 AIShop Backend API',
    version: '1.0.0',
    docs:    `http://localhost:${config.server.port}/api-docs`,
    api:     `http://localhost:${config.server.port}${config.server.apiPrefix}`,
    health:  `http://localhost:${config.server.port}${config.server.apiPrefix}/health`,
  });
});

app.use(notFoundHandler);

app.use(errorHandler);

module.exports = app;
