/**
 * @file errorHandler.js
 * @description Global error handling and fallback middlewares.
 * Provides a 404 handler and a centralized error handler for the application.
 * @module middlewares/errorHandler
 */

import { logger } from '../utils/logger.js';

/**
 * Middleware handling unmatched routes (404 Not Found).
 *
 * This middleware should be registered after all route definitions.
 *
 * @function notFound
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {import('express').Response} JSON response indicating the resource was not found.
 *
 * @example
 * // Usage
 * app.use(notFound);
 */
export function notFound(req, res) {
    return res.status(404).json({ message: 'Not found' });
}

/**
 * Global error handling middleware.
 *
 * Logs unexpected errors and sends a standardized JSON error response.
 * Should be registered after all other middlewares and routes.
 *
 * @function errorHandler
 * @param {Error} err - Error object thrown by the application.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {import('express').Response} JSON response containing the error message.
 *
 * @example
 * // Usage
 * app.use(errorHandler);
 */
export function errorHandler(err, req, res, next) {
    logger.error({ err }, 'Unhandled error');
    const status = err.statusCode || 500;
    const message = err.message || 'Internal server error';
    return res.status(status).json({ message });
}