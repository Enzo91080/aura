/**
 * @file auth.js
 * @description Authentication and authorization middlewares.
 * Provides JWT-based authentication and role-based access control.
 * @module middlewares/auth
 */

import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

/**
 * Middleware that enforces JWT authentication.
 *
 * Extracts the token from the `Authorization` header, validates it,
 * loads the associated user, and attaches a sanitized user object
 * to the request.
 *
 * @function requireAuth
 * @returns {import('express').RequestHandler} Express middleware enforcing authentication.
 *
 * @example
 * // Usage in routes
 * router.get('/me', requireAuth(), controller.getMe);
 */
export function requireAuth() {
    return async(req, res, next) => {
        try {
            const header = req.headers.authorization || '';
            const token = header.startsWith('Bearer ') ? header.slice(7) : null;
            if (!token) return res.status(401).json({ message: 'Missing token' });

            const payload = jwt.verify(token, env.JWT_SECRET);
            const user = await User.findById(payload.sub).lean();
            if (!user) return res.status(401).json({ message: 'Invalid token' });

            req.user = { id: String(user._id), email: user.email, role: user.role };
            return next();
        } catch (err) {
            return res.status(401).json({ message: 'Invalid token' });
        }
    };
}

/**
 * Middleware that enforces role-based authorization.
 *
 * Ensures the authenticated user has one of the required roles.
 * Must be used after `requireAuth`.
 *
 * @function requireRole
 * @param {...string} roles - Allowed user roles.
 * @returns {import('express').RequestHandler} Express middleware enforcing authorization.
 *
 * @example
 * // Allow only ADMIN users
 * router.post(
 *   '/admin-only',
 *   requireAuth(),
 *   requireRole('ADMIN'),
 *   controller.adminAction
 * );
 */
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ message: 'Unauthenticated' });
        if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
        return next();
    };
}