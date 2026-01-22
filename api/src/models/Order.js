/**
 * @file Order.js
 * @description Mongoose model representing a customer order.
 * Includes items snapshot, status, total calculation, and optional notes.
 * @module models/Order
 */

import mongoose from 'mongoose';

/**
 * Schema representing a single item in an order.
 *
 * @typedef {Object} OrderItem
 * @property {mongoose.Types.ObjectId} productId - Reference to the Product.
 * @property {string} name - Snapshot of the product name at order time.
 * @property {number} unitPriceCents - Snapshot of the product price at order time (in cents).
 * @property {number} qty - Quantity of this product in the order (minimum 1).
 */
const orderItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    unitPriceCents: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 }
}, { _id: false });

/**
 * Mongoose schema defining an order.
 *
 * @typedef {Object} OrderDocument
 * @property {mongoose.Types.ObjectId} tableId - Reference to the Table.
 * @property {string} tableName - Snapshot of the table name at order time.
 * @property {'NEW'|'PREPARING'|'READY'|'SERVED'|'CANCELLED'} status - Current order status.
 * @property {OrderItem[]} items - Array of order items.
 * @property {string} note - Optional note for the order.
 * @property {number} totalCents - Total amount of the order in cents.
 * @property {Date} createdAt - Creation timestamp.
 * @property {Date} updatedAt - Last update timestamp.
 */
const orderSchema = new mongoose.Schema({
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    tableName: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ['NEW', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'], default: 'NEW' },
    items: { type: [orderItemSchema], required: true },
    note: { type: String, default: '' },
    totalCents: { type: Number, required: true, min: 0 }
}, { timestamps: true });

/**
 * Indexes for efficient querying by status and creation date.
 * @name OrderSchemaIndexes
 */
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ tableId: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);