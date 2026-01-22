/**
 * @file order.js
 * @description Routes for managing orders.
 * Public endpoints allow clients to create orders and track active orders.
 * Staff endpoints allow listing orders and updating order status.
 * Uses JWT authentication, role-based access control, and Zod validation.
 * @module routes/order
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createOrder, getOrder, listOrders, listActiveOrders, updateOrderStatus, searchOrders, exportOrdersCSV, exportOrdersPDF } from '../controllers/ordersController.js';

const router = Router();

/**
 * Zod schema to validate order creation request body.
 *
 * @constant
 * @type {z.ZodObject}
 */
const createOrderSchema = z.object({
    tableId: z.string().min(1),
    note: z.string().optional(),
    items: z.array(
        z.object({
            productId: z.string().min(1),
            qty: z.number().int().min(1)
        })
    ).min(1)
});

/**
 * Zod schema to validate order status update request body.
 *
 * @constant
 * @type {z.ZodObject}
 */
const updateStatusSchema = z.object({
    status: z.enum(['NEW', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'])
});

/**
 * POST /
 *
 * Create a new order (client-facing endpoint).
 *
 * @name POST /orders
 * @function
 * @middleware validateBody(createOrderSchema)
 * @controller createOrder
 */
router.post('/', validateBody(createOrderSchema), createOrder);

/**
 * GET /active
 *
 * Retrieve active orders for public tracking (client/kitchen display).
 *
 * @name GET /orders/active
 * @function
 * @controller listActiveOrders
 */
router.get('/active', listActiveOrders);

/**
 * GET /search
 *
 * Search and filter orders with advanced filters (staff-facing).
 * Supports: status, tableId, dateFrom, dateTo, minAmount, maxAmount, search, pagination, sort.
 *
 * @name GET /orders/search
 * @function
 * @middleware requireAuth(), requireRole('MANAGER', 'STAFF')
 * @controller searchOrders
 */
router.get('/search', requireAuth(), requireRole('MANAGER', 'STAFF'), searchOrders);

/**
 * GET /export/csv
 *
 * Export filtered orders as CSV (staff-facing).
 * Supports same filters as /search endpoint.
 *
 * @name GET /orders/export/csv
 * @function
 * @middleware requireAuth(), requireRole('MANAGER', 'STAFF')
 * @controller exportOrdersCSV
 */
router.get('/export/csv', requireAuth(), requireRole('MANAGER', 'STAFF'), exportOrdersCSV);

/**
 * GET /export/pdf
 *
 * Export filtered orders as PDF data (staff-facing).
 * Supports same filters as /search endpoint.
 *
 * @name GET /orders/export/pdf
 * @function
 * @middleware requireAuth(), requireRole('MANAGER', 'STAFF')
 * @controller exportOrdersPDF
 */
router.get('/export/pdf', requireAuth(), requireRole('MANAGER', 'STAFF'), exportOrdersPDF);

/**
 * GET /:id
 *
 * Retrieve a single order by ID (client-facing endpoint).
 *
 * @name GET /orders/:id
 * @function
 * @controller getOrder
 */
router.get('/:id', getOrder);

/**
 * GET /
 *
 * List all orders (staff-facing).
 * Requires authentication and MANAGER or STAFF role.
 *
 * @name GET /orders
 * @function
 * @middleware requireAuth(), requireRole('MANAGER', 'STAFF')
 * @controller listOrders
 */
router.get('/', requireAuth(), requireRole('MANAGER', 'STAFF'), listOrders);

/**
 * PATCH /:id/status
 *
 * Update the status of an existing order (staff-facing).
 * Requires authentication and MANAGER or STAFF role.
 *
 * @name PATCH /orders/:id/status
 * @function
 * @middleware requireAuth(), requireRole('MANAGER', 'STAFF'), validateBody(updateStatusSchema)
 * @controller updateOrderStatus
 */
router.patch('/:id/status', requireAuth(), requireRole('MANAGER', 'STAFF'), validateBody(updateStatusSchema), updateOrderStatus);

export default router;