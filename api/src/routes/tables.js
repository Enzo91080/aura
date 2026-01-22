/**
 * @file tables.js
 * @description Routes for managing café tables.
 * Supports listing (public for active tables), creation, update, and deletion of tables.
 * Uses JWT authentication, role-based access control, and request validation.
 * @module routes/tables
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { listTables, getTable, createTable, updateTable, deleteTable } from '../controllers/tablesController.js';

const router = Router();

/**
 * Zod schema used to validate table request body.
 *
 * @constant
 * @type {z.ZodObject}
 */
const tableSchema = z.object({
    name: z.string().min(1),
    capacity: z.number().int().min(1).optional().default(4),
    isActive: z.boolean().optional().default(true),
    sortOrder: z.number().int().optional().default(0)
});

/**
 * GET /
 *
 * Retrieve a list of all tables, sorted by sortOrder and name.
 * Public endpoint - can filter by isActive query parameter.
 *
 * @name GET /tables
 * @function
 * @controller listTables
 */
router.get('/', listTables);

/**
 * GET /:id
 *
 * Retrieve a single table by ID.
 *
 * @name GET /tables/:id
 * @function
 * @controller getTable
 */
router.get('/:id', getTable);

/**
 * POST /
 *
 * Create a new table.
 * Requires authentication and the MANAGER role.
 *
 * @name POST /tables
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), validateBody(tableSchema)
 * @controller createTable
 */
router.post('/', requireAuth(), requireRole('MANAGER'), validateBody(tableSchema), createTable);

/**
 * PUT /:id
 *
 * Update an existing table by its ID.
 * Requires authentication and the MANAGER role.
 *
 * @name PUT /tables/:id
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), validateBody(tableSchema.partial())
 * @controller updateTable
 */
router.put('/:id', requireAuth(), requireRole('MANAGER'), validateBody(tableSchema.partial()), updateTable);

/**
 * DELETE /:id
 *
 * Delete a table by its ID.
 * Requires authentication and the MANAGER role.
 *
 * @name DELETE /tables/:id
 * @function
 * @middleware requireAuth(), requireRole('MANAGER')
 * @controller deleteTable
 */
router.delete('/:id', requireAuth(), requireRole('MANAGER'), deleteTable);

export default router;
