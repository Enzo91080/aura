/**
 * @file Product.js
 * @description Mongoose model representing a product in the menu.
 * Products are linked to categories and include availability and pricing information.
 * @module models/Product
 */

import mongoose from 'mongoose';

/**
 * Mongoose schema defining a product.
 *
 * @typedef {Object} ProductDocument
 * @property {string} name - Product name.
 * @property {string} description - Product description (optional).
 * @property {number} priceCents - Product price in cents (must be >= 0).
 * @property {mongoose.Types.ObjectId} categoryId - Reference to the product's category.
 * @property {boolean} isAvailable - Product availability status.
 * @property {string} imageUrl - Product image URL (optional).
 * @property {Date} createdAt - Creation timestamp.
 * @property {Date} updatedAt - Last update timestamp.
 */
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  priceCents: { type: Number, required: true, min: 0 },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  isAvailable: { type: Boolean, default: true },
  imageUrl: { type: String, default: '' },
  isPinned: { type: Boolean, default: false }
}, { timestamps: true });

/**
 * Index to optimize queries by category and availability.
 *
 * @name ProductSchemaIndexes
 */
productSchema.index({ categoryId: 1, isAvailable: 1 });

/**
 * Product model.
 *
 * @type {mongoose.Model<ProductDocument>}
 */
export const Product = mongoose.model('Product', productSchema);