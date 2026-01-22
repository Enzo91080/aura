/**
 * Vercel Serverless Function handler
 * This file is used by Vercel to handle all API requests
 * 
 * Note: In serverless environments, the connection to MongoDB is cached
 * between invocations to improve performance.
 */

import { buildApp } from '../src/app.js';
import { connectDb } from '../src/db.js';
import { assertEnv } from '../src/config/env.js';
import { logger } from '../src/utils/logger.js';
import mongoose from 'mongoose';

let app = null;
let isConnecting = false;

async function ensureDbConnection() {
  // Check if already connected
  if (mongoose.connection.readyState === 1) {
    return;
  }

  // Prevent multiple simultaneous connection attempts
  if (isConnecting) {
    await new Promise((resolve) => {
      const checkConnection = setInterval(() => {
        if (mongoose.connection.readyState === 1) {
          clearInterval(checkConnection);
          resolve();
        }
      }, 100);
    });
    return;
  }

  try {
    isConnecting = true;
    assertEnv();
    await connectDb();
    logger.info('Database connected for Vercel serverless function');
  } catch (error) {
    logger.error({ err: error }, 'Failed to connect to database');
    isConnecting = false;
    throw error;
  } finally {
    isConnecting = false;
  }
}

async function getApp() {
  if (!app) {
    await ensureDbConnection();
    app = buildApp();
  }
  return app;
}

// Vercel serverless function handler
export default async function handler(req, res) {
  try {
    const appInstance = await getApp();
    // Vercel passe req et res directement à Express
    return appInstance(req, res);
  } catch (error) {
    logger.error({ err: error }, 'Handler error');
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Internal server error', 
        message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
      });
    }
  }
}
