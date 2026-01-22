/**
 * @file app.js
 * @description Main application entry point.
 * Sets up the Express app with security, CORS, rate limiting,
 * JSON parsing, routes, Swagger docs, and error handling.
 * @module app
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import { env } from './config/env.js';
import { httpLogger } from './utils/logger.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.js';
import categoriesRoutes from './routes/categories.js';
import productsRoutes from './routes/products.js';
import ordersRoutes from './routes/orders.js';
import tablesRoutes from './routes/tables.js';
import reservationsRoutes from './routes/reservations.js';
import uploadRoutes from './routes/upload.js';
import { swaggerSpec } from './swagger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Builds and configures the Express application.
 *
 * Configurations include:
 * - Helmet security headers
 * - JSON body parsing
 * - Rate limiting
 * - CORS with whitelist support
 * - Health check endpoint
 * - Swagger API documentation
 * - Application routes for auth, categories, products, orders, tables, and upload
 * - Static file serving for uploads
 * - 404 and global error handling
 *
 * @function buildApp
 * @returns {import('express').Express} Configured Express application instance
 *
 * @example
 * import { buildApp } from './app.js';
 * const app = buildApp();
 * app.listen(3000, () => console.log('Server started'));
 */
export function buildApp() {
  const app = express();

  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false
  }));
  // app.use(httpLogger);
  app.use(express.json({ limit: '1mb' }));

  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use(limiter);

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (env.CORS_ORIGINS.length === 0) return cb(null, true);
        return env.CORS_ORIGINS.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'));
      },
      credentials: true
    })
  );

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Serve static files from uploads directory with CORS headers
  app.use('/uploads', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  }, express.static(uploadsDir));

  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoriesRoutes);
  app.use('/api/products', productsRoutes);
  app.use('/api/orders', ordersRoutes);
  app.use('/api/tables', tablesRoutes);
  app.use('/api/reservations', reservationsRoutes);
  app.use('/api/upload', uploadRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
