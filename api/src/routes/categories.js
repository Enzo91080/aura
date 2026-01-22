/**
 * @file categories.js
 * @description Routes for managing product categories.
 * Supports listing, creation, update, and deletion of categories.
 * Uses JWT authentication, role-based access control, and request validation.
 * @module routes/categories
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoriesController.js';

const router = Router();

/**
 * Zod schema used to validate category request body.
 *
 * @constant
 * @type {z.ZodObject}
 */
const categorySchema = z.object({
    name: z.string().min(1),
    sortOrder: z.number().int().optional().default(0)
});

/**
 * GET /
 *
 * Retrieve a list of all categories, sorted by sortOrder and name.
 *
 * @name GET /categories
 * @function
 * @controller listCategories
 */
router.get('/', listCategories);

/**
 * POST /
 *
 * Create a new category.
 * Requires authentication and the MANAGER role.
 *
 * @name POST /categories
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), validateBody(categorySchema)
 * @controller createCategory
 */
router.post('/', requireAuth(), requireRole('MANAGER'), validateBody(categorySchema), createCategory);

/**
 * PUT /:id
 *
 * Update an existing category by its ID.
 * Requires authentication and the MANAGER role.
 *
 * @name PUT /categories/:id
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), validateBody(categorySchema.partial())
 * @controller updateCategory
 */
router.put('/:id', requireAuth(), requireRole('MANAGER'), validateBody(categorySchema.partial()), updateCategory);

/**
 * DELETE /:id
 *
 * Delete a category by its ID.
 * Requires authentication and the MANAGER role.
 *
 * @name DELETE /categories/:id
 * @function
 * @middleware requireAuth(), requireRole('MANAGER')
 * @controller deleteCategory
 */
router.delete('/:id', requireAuth(), requireRole('MANAGER'), deleteCategory);

export default router;