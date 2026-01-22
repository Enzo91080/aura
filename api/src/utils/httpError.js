/**
 * Represents an HTTP error with status code and optional additional details.
 *
 * @extends Error
 */

/**
 * Create an HttpError.
 *
 * @param {number} status - HTTP status code (e.g., 404, 400, 500).
 * @param {string} message - Error message describing what went wrong.
 * @param {any} [details] - Optional additional details about the error.
 *
 * @example
 * throw new HttpError(404, 'Product not found', { productId: '123' });
 */
export class HttpError extends Error {
    constructor(status, message, details) {
        super(message);
        this.status = status;
        this.details = details;
    }
}