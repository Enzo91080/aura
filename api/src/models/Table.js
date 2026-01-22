/**
 * @file Table.js
 * @description Mongoose model representing a table in the café.
 * Tables are used to identify where orders are placed.
 * @module models/Table
 */

import mongoose from 'mongoose';

/**
 * Mongoose schema defining a table.
 *
 * @typedef {Object} TableDocument
 * @property {string} name - Table identifier (e.g., "Table 1", "Terrasse 3").
 * @property {number} capacity - Number of seats at the table.
 * @property {boolean} isActive - Whether the table is currently in use.
 * @property {number} sortOrder - Display order of the table.
 * @property {Date} createdAt - Creation timestamp.
 * @property {Date} updatedAt - Last update timestamp.
 */
const tableSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, unique: true },
    capacity: { type: Number, default: 4, min: 1 },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

tableSchema.index({ sortOrder: 1, name: 1 });
tableSchema.index({ isActive: 1 });

export const Table = mongoose.model('Table', tableSchema);
