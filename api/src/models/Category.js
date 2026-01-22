/**
 * @file Category.js
 * @description Mongoose model representing a product category.
 * Categories are used to group products and define their display order.
 * @module models/Category
 */

import mongoose from 'mongoose';

/**
 * Mongoose schema defining a category.
 *
 * @typedef {Object} CategoryDocument
 * @property {string} name - Category name.
 * @property {number} sortOrder - Display order of the category.
 * @property {Date} createdAt - Creation timestamp.
 * @property {Date} updatedAt - Last update timestamp.
 */
const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

categorySchema.index({ sortOrder: 1, name: 1 });

export const Category = mongoose.model('Category', categorySchema);