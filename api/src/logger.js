/**
 * @file logger.js
 * @description Configures and exports a Pino logger for the application.
 * Redacts sensitive information such as Authorization headers.
 * @module utils/logger
 */

import pino from "pino";
import { env } from "./config/env.js";

/**
 * General purpose logger instance for the application.
 *
 * Logs messages with the configured level.
 * Redacts sensitive paths like Authorization headers.
 *
 * @type {import('pino').Logger}
 *
 * @example
 * import { logger } from './logger.js';
 * logger.info('Server started');
 * logger.error({ err }, 'Unhandled error occurred');
 */
export const logger = pino({
    level: env.logLevel,
    redact: {
        paths: ["req.headers.authorization"],
        remove: true
    }
});