/**
 * @file orderController.js
 * @description Controller responsible for managing customer orders and order status lifecycle.
 * Includes request validation schemas and order-related CRUD operations.
 * @module controllers/orderController
 */
import { z } from "zod";
import * as orderService from "../services/orderService.js";

/**
 * Zod schema used to validate order creation payload.
 *
 * @constant
 * @type {z.ZodObject}
 */
export const createOrderSchema = z.object({
    tableNumber: z.string().min(1),
    note: z.string().optional().default(""),
    items: z.array(
        z.object({
            productId: z.string().min(1),
            qty: z.number().int().min(1)
        })
    ).min(1)
});

/**
 * Zod schema used to validate order status update payload.
 *
 * @constant
 * @type {z.ZodObject}
 */
export const updateStatusSchema = z.object({
    status: z.enum(["NEW", "PREPARING", "READY", "SERVED", "CANCELLED"])
});

/**
 * Create a new order.
 *
 * @async
 * @function postOrder
 * @param {import('express').Request} req - Express request object containing order data.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the created order.
 *
 * @example
 * // Request body example
 * {
 *   "tableNumber": "12",
 *   "note": "No onions",
 *   "items": [
 *     { "productId": "64f1c...", "qty": 2 }
 *   ]
 * }
 */
export async function postOrder(req, res, next) {
    try {
        const order = await orderService.createOrder(req.body);
        res.status(201).json({ order });
    } catch (e) { next(e); }
}

/**
 * Retrieve a list of orders.
 *
 * Optionally filters orders by status using the `status` query parameter.
 *
 * @async
 * @function getOrders
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the list of orders.
 *
 * @example
 * // Query example
 * /orders?status=PREPARING
 */
export async function getOrders(req, res, next) {
    try {
        const status = req.query.status;
        const orders = await orderService.listOrders({ status });
        res.json({ orders });
    } catch (e) { next(e); }
}

/**
 * Retrieve a single order by its ID.
 *
 * @async
 * @function getOrderById
 * @param {import('express').Request} req - Express request object containing order ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the order.
 */
export async function getOrderById(req, res, next) {
    try {
        const order = await orderService.getOrder(req.params.id);
        res.json({ order });
    } catch (e) { next(e); }
}

/**
 * Update the status of an existing order.
 *
 * @async
 * @function patchOrderStatus
 * @param {import('express').Request} req - Express request object containing order ID in params and new status in the body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the updated order.
 *
 * @example
 * // Request body example
 * {
 *   "status": "READY"
 * }
 */
export async function patchOrderStatus(req, res, next) {
    try {
        const updated = await orderService.updateOrderStatus(req.params.id, req.body.status);
        res.json({ order: updated });
    } catch (e) { next(e); }
}