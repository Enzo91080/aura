/**
 * @file auth.js
 * @description Routes for authentication: login and fetching the current authenticated user.
 * Applies body validation and JWT-based authentication middleware.
 * @module routes/auth
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/auth.js';
import { postLogin, getMe } from '../controllers/authController.js';

const router = Router();

/**
 * Zod schema used to validate login request body.
 *
 * @constant
 * @type {z.ZodObject}
 */
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
});

/**
 * POST /login
 *
 * Authenticates a user with email and password.
 * Returns a JWT token and user info on success.
 *
 * @name POST /login
 * @function
 * @middleware validateBody(loginSchema)
 * @controller postLogin
 */
router.post('/login', validateBody(loginSchema), postLogin);

/**
 * GET /me
 *
 * Returns information about the currently authenticated user.
 *
 * @name GET /me
 * @function
 * @middleware requireAuth()
 * @controller getMe
 */
router.get('/me', requireAuth(), getMe);

export default router;