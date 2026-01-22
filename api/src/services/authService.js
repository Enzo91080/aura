/**
 * @file authService.js
 * @description Authentication service handling login and JWT token generation.
 * @module services/authService
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

/**
 * Log in a user with email and password.
 *
 * Validates the provided credentials, and if correct,
 * returns a JWT token and a sanitized user object.
 *
 * @async
 * @function login
 * @param {string} email - User email.
 * @param {string} password - Plain text password.
 * @returns {Promise<{ token: string, user: { id: string, email: string, role: string } } | null>}
 *          Returns an object with JWT token and user info on success, or null if authentication fails.
 *
 * @example
 * const result = await login('user@example.com', 'password123');
 * if (result) {
 *   console.log(result.token); // JWT token
 *   console.log(result.user);  // { id, email, role }
 * } else {
 *   console.log('Invalid credentials');
 * }
 */
export async function login(email, password) {
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;

    const token = jwt.sign({ role: user.role }, env.JWT_SECRET, {
        subject: String(user._id),
        expiresIn: '12h'
    });

    return {
        token,
        user: { id: String(user._id), email: user.email, role: user.role }
    };
}