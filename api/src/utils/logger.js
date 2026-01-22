/**
 * @file logger.js
 * @description Configures logging for the application using Pino.
 * Provides both general logger and HTTP request logger middleware.
 * @module utils/logger
 */

import pino from 'pino';
import pinoHttp from 'pino-http';
import { env } from '../config/env.js';

/**
 * General purpose logger for the application.
 *
 * Redacts sensitive information such as Authorization headers.
 *
 * @type {import('pino').Logger}
 *
 * @example
 * logger.info('Application started');
 * logger.error({ err }, 'Unhandled error');
 */
export const logger = pino({
    level: env.LOG_LEVEL,
    redact: {
        paths: ['req.headers.authorization'],
        remove: true
    }
});

export const httpLogger = pinoHttp({ logger });