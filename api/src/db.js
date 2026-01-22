/**
 * @file db.js
 * @description MongoDB connection utility using Mongoose.
 * Handles connecting to the database and logs the connection status.
 * @module utils/db
 */

import mongoose from 'mongoose';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

export async function connectDb() {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGO_URI, {
        autoIndex: true
    });
    logger.info('MongoDB connected');
}