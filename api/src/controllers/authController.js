/**
 * @file auth.controller.js
 * @description Authentication controller handling login and user identity retrieval.
 * @module controllers/authController
 */
import { login } from '../services/authService.js';

/**
 * Handle user login.
 *
 * @async
 * @function postLogin
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing authentication data or an error message.
 *
 * @example
 * // Request body example
 * {
 *   "email": "user@example.com",
 *   "password": "strongPassword123"
 * }
 *
 * // Success response example
 * {
 *   "token": "jwt-token",
 *   "user": {
 *     "id": "123",
 *     "email": "user@example.com"
 *   }
 * }
 */
export async function postLogin(req, res) {
    const { email, password } = req.body;
    const result = await login(email, password);
    if (!result) return res.status(401).json({ message: 'Invalid credentials' });
    return res.json(result);
}

/**
 * Retrieve the currently authenticated user.
 *
 * @async
 * @function getMe
 * @param {import('express').Request} req - Express request object containing the authenticated user.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the authenticated user.
 *
 * @example
 * // Success response example
 * {
 *   "user": {
 *     "id": "123",
 *     "email": "user@example.com"
 *   }
 * }
 */
export async function getMe(req, res) {
    return res.json({ user: req.user });
}