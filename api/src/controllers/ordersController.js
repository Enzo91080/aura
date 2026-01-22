/**
 * @file ordersController.js
 * @description Controller responsible for handling order creation, retrieval,
 * listing, public order tracking, and order status updates.
 * @module controllers/ordersController
 */

import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Table } from '../models/Table.js';

/**
 * Safely convert a string to a MongoDB ObjectId.
 *
 * @function toObjectId
 * @param {string} id - String representing a MongoDB ObjectId.
 * @returns {mongoose.Types.ObjectId|null} A valid ObjectId or null if invalid.
 */
function toObjectId(id) {
    try {
        return new mongoose.Types.ObjectId(id);
    } catch {
        return null;
    }
}

/**
 * Create a new order.
 *
 * This endpoint validates the table, product availability, snapshots product data
 * (name and price), computes the total amount, and initializes the order status to `NEW`.
 *
 * @async
 * @function createOrder
 * @param {import('express').Request} req - Express request object containing order data.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the created order or an error message.
 *
 * @example
 * // Request body example
 * {
 *   "tableId": "64f1c...",
 *   "note": "Extra spicy",
 *   "items": [
 *     { "productId": "64f1c...", "qty": 2 }
 *   ]
 * }
 */
export async function createOrder(req, res) {
    const { tableId, items, note } = req.body;

    // Validate table exists and is active
    const tableOid = toObjectId(tableId);
    if (!tableOid) return res.status(400).json({ message: 'Invalid tableId' });

    const table = await Table.findOne({ _id: tableOid, isActive: true }).lean();
    if (!table) return res.status(400).json({ message: 'Table not found or inactive' });

    const productIds = items.map(i => toObjectId(i.productId)).filter(Boolean);
    if (productIds.length !== items.length) return res.status(400).json({ message: 'Invalid productId in items' });

    const products = await Product.find({ _id: { $in: productIds }, isAvailable: true }).lean();
    const byId = new Map(products.map(p => [String(p._id), p]));

    const snapshotItems = [];
    let totalCents = 0;
    for (const it of items) {
        const p = byId.get(String(it.productId));
        if (!p) return res.status(400).json({ message: `Product unavailable or not found: ${it.productId}` });
        const qty = Number(it.qty);
        if (!Number.isFinite(qty) || qty < 1) return res.status(400).json({ message: 'Invalid qty' });
        snapshotItems.push({
            productId: p._id,
            name: p.name,
            unitPriceCents: p.priceCents,
            qty
        });
        totalCents += p.priceCents * qty;
    }

    const order = await Order.create({
        tableId: table._id,
        tableName: table.name,
        items: snapshotItems,
        note: note || '',
        totalCents,
        status: 'NEW'
    });

    return res.status(201).json({ order });
}

/**
 * Retrieve a single order by its ID.
 *
 * @async
 * @function getOrder
 * @param {import('express').Request} req - Express request object containing order ID in params.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the order or an error message.
 */
export async function getOrder(req, res) {
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json({ order });
}

/**
 * Retrieve a list of orders.
 *
 * Orders can be optionally filtered by status using the `status` query parameter.
 * Results are sorted by creation date (most recent first) and limited to 200 entries.
 *
 * @async
 * @function listOrders
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the list of orders.
 */
export async function listOrders(req, res) {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;
    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ orders });
}


/**
 * Retrieve active orders for public tracking (e.g. kitchen or fast-food display).
 *
 * Returns all orders with status `NEW` or `PREPARING`, and only the 10 most recent `READY` orders.
 * This prevents the display from being cluttered with old ready orders.
 * Sensitive order details are intentionally omitted.
 *
 * @async
 * @function listActiveOrders
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing active orders.
 */
export async function listActiveOrders(req, res) {
    const selectFields = '_id tableId tableName status createdAt';

    // Fetch all NEW and PREPARING orders (still in queue)
    const pendingOrders = await Order.find({ status: { $in: ['NEW', 'PREPARING'] } })
        .sort({ createdAt: 1 }) // Plus anciennes en premier (file d'attente)
        .select(selectFields)
        .lean();

    // Fetch only the 10 most recent READY orders
    const readyOrders = await Order.find({ status: 'READY' })
        .sort({ updatedAt: -1 }) // Les plus récemment passées à READY en premier
        .limit(5)
        .select(selectFields)
        .lean();

    // Combine and return
    const orders = [...pendingOrders, ...readyOrders];
    return res.json({ orders });
}

/**
 * Update the status of an existing order.
 *
 * @async
 * @function updateOrderStatus
 * @param {import('express').Request} req - Express request object containing order ID in params and new status in the body.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the updated order or an error message.
 *
 * @example
 * // Request body example
 * {
 *   "status": "PREPARING"
 * }
 */
export async function updateOrderStatus(req, res) {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json({ order });
}

/**
 * Retrieve filtered orders with advanced search and pagination.
 *
 * Filters available:
 * - status: comma-separated list (NEW, PREPARING, READY, SERVED, CANCELLED)
 * - tableId: filter by table
 * - dateFrom: filter orders created from this date (ISO 8601)
 * - dateTo: filter orders created until this date (ISO 8601)
 * - minAmount: minimum total in cents
 * - maxAmount: maximum total in cents
 * - search: search in tableName and note
 * - page: page number (default 1)
 * - limit: items per page (default 50, max 200)
 * - sort: createdAt (default -1 for desc), totalCents, status
 *
 * @async
 * @function searchOrders
 * @param {import('express').Request} req - Express request object with query filters.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing filtered orders and pagination info.
 */
export async function searchOrders(req, res) {
    try {
        const {
            status,
            tableId,
            dateFrom,
            dateTo,
            minAmount,
            maxAmount,
            search,
            page = '1',
            limit = '50',
            sort = 'createdAt',
            order = '-1'
        } = req.query;

        // Build query
        const query = {};

        // Status filter
        if (status) {
            const statuses = status.split(',').map(s => s.trim().toUpperCase());
            query.status = { $in: statuses };
        }

        // Table filter
        if (tableId && toObjectId(tableId)) {
            query.tableId = toObjectId(tableId);
        }

        // Date range filter
        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
            if (dateTo) {
                const endDate = new Date(dateTo);
                endDate.setHours(23, 59, 59, 999);
                query.createdAt.$lte = endDate;
            }
        }

        // Amount range filter
        if (minAmount || maxAmount) {
            query.totalCents = {};
            if (minAmount) query.totalCents.$gte = Number(minAmount);
            if (maxAmount) query.totalCents.$lte = Number(maxAmount);
        }

        // Text search in tableName and note
        if (search) {
            query.$or = [
                { tableName: { $regex: search, $options: 'i' } },
                { note: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const pageNum = Math.max(1, Number(page) || 1);
        const limitNum = Math.min(200, Math.max(1, Number(limit) || 50));
        const skip = (pageNum - 1) * limitNum;

        // Sort
        const sortObj = {};
        const sortOrder = order === '1' ? 1 : -1;
        if (['createdAt', 'totalCents', 'status'].includes(sort)) {
            sortObj[sort] = sortOrder;
        } else {
            sortObj.createdAt = -1;
        }

        // Execute query
        const orders = await Order.find(query)
            .sort(sortObj)
            .skip(skip)
            .limit(limitNum)
            .lean();

        const total = await Order.countDocuments(query);

        return res.json({
            orders,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                pages: Math.ceil(total / limitNum)
            }
        });
    } catch (err) {
        return res.status(400).json({ message: 'Invalid query parameters', error: err.message });
    }
}

/**
 * Export orders as CSV.
 *
 * @async
 * @function exportOrdersCSV
 * @param {import('express').Request} req - Express request object with same filters as searchOrders.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} CSV file download.
 */
export async function exportOrdersCSV(req, res) {
    try {
        const {
            status,
            tableId,
            dateFrom,
            dateTo,
            minAmount,
            maxAmount,
            search
        } = req.query;

        // Build same query as searchOrders
        const query = {};

        if (status) {
            const statuses = status.split(',').map(s => s.trim().toUpperCase());
            query.status = { $in: statuses };
        }

        if (tableId && toObjectId(tableId)) {
            query.tableId = toObjectId(tableId);
        }

        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
            if (dateTo) {
                const endDate = new Date(dateTo);
                endDate.setHours(23, 59, 59, 999);
                query.createdAt.$lte = endDate;
            }
        }

        if (minAmount || maxAmount) {
            query.totalCents = {};
            if (minAmount) query.totalCents.$gte = Number(minAmount);
            if (maxAmount) query.totalCents.$lte = Number(maxAmount);
        }

        if (search) {
            query.$or = [
                { tableName: { $regex: search, $options: 'i' } },
                { note: { $regex: search, $options: 'i' } }
            ];
        }

        const orders = await Order.find(query).sort({ createdAt: -1 }).lean();

        // Generate CSV
        const headers = ['ID', 'Table', 'Status', 'Total (€)', 'Items Count', 'Note', 'Created At'];
        const rows = orders.map(o => [
            o._id.toString(),
            o.tableName,
            o.status,
            (o.totalCents / 100).toFixed(2),
            o.items.length,
            o.note || '',
            new Date(o.createdAt).toLocaleString('fr-FR')
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="commandes_${new Date().toISOString().split('T')[0]}.csv"`);
        return res.send(csvContent);
    } catch (err) {
        return res.status(400).json({ message: 'Error generating CSV', error: err.message });
    }
}

/**
 * Export orders as PDF (requires pdfkit).
 * For now, returns a JSON with order data that can be processed by frontend.
 *
 * @async
 * @function exportOrdersPDF
 * @param {import('express').Request} req - Express request object with same filters as searchOrders.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} PDF file download or JSON data.
 */
export async function exportOrdersPDF(req, res) {
    try {
        const {
            status,
            tableId,
            dateFrom,
            dateTo,
            minAmount,
            maxAmount,
            search
        } = req.query;

        // Build same query as searchOrders
        const query = {};

        if (status) {
            const statuses = status.split(',').map(s => s.trim().toUpperCase());
            query.status = { $in: statuses };
        }

        if (tableId && toObjectId(tableId)) {
            query.tableId = toObjectId(tableId);
        }

        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
            if (dateTo) {
                const endDate = new Date(dateTo);
                endDate.setHours(23, 59, 59, 999);
                query.createdAt.$lte = endDate;
            }
        }

        if (minAmount || maxAmount) {
            query.totalCents = {};
            if (minAmount) query.totalCents.$gte = Number(minAmount);
            if (maxAmount) query.totalCents.$lte = Number(maxAmount);
        }

        if (search) {
            query.$or = [
                { tableName: { $regex: search, $options: 'i' } },
                { note: { $regex: search, $options: 'i' } }
            ];
        }

        const orders = await Order.find(query).sort({ createdAt: -1 }).lean();

        // Return JSON data - frontend will handle PDF generation with a library like jsPDF or pdfkit
        return res.json({
            orders: orders.map(o => ({
                _id: o._id,
                tableName: o.tableName,
                status: o.status,
                totalCents: o.totalCents,
                items: o.items,
                note: o.note,
                createdAt: o.createdAt,
                updatedAt: o.updatedAt
            }))
        });
    } catch (err) {
        return res.status(400).json({ message: 'Error generating PDF data', error: err.message });
    }
}