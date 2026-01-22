/**
 * @file categoriesController.js
 * @description Controller responsible for managing categories.
 * @module controllers/categoriesController
 */

import { Category } from '../models/Category.js';

/**
 * Retrieve the list of all categories.
 *
 * Categories are sorted by `sortOrder` first and then by `name`.
 *
 * @async
 * @function listCategories
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the list of categories.
 *
 * @example
 * // Success response example
 * {
 *   "categories": [
 *     {
 *       "_id": "64f1c...",
 *       "name": "Electronics",
 *       "sortOrder": 1
 *     }
 *   ]
 * }
 */
export async function listCategories(req, res) {
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
    return res.json({ categories });
}

/**
 * Create a new category.
 *
 * @async
 * @function createCategory
 * @param {import('express').Request} req - Express request object containing category data in the body.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the created category.
 *
 * @example
 * // Request body example
 * {
 *   "name": "Books",
 *   "sortOrder": 2
 * }
 *
 * // Success response example
 * {
 *   "category": {
 *     "_id": "64f1c...",
 *     "name": "Books",
 *     "sortOrder": 2
 *   }
 * }
 */
export async function createCategory(req, res) {
    const category = await Category.create(req.body);
    return res.status(201).json({ category });
}

/**
 * Update an existing category.
 *
 * @async
 * @function updateCategory
 * @param {import('express').Request} req - Express request object containing the category ID in params and update data in the body.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the updated category or an error message.
 *
 * @example
 * // URL params example
 * /categories/64f1c...
 *
 * // Request body example
 * {
 *   "name": "Updated Category"
 * }
 */
export async function updateCategory(req, res) {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!category) return res.status(404).json({ message: 'Category not found' });
    return res.json({ category });
}

/**
 * Delete a category by its ID.
 *
 * @async
 * @function deleteCategory
 * @param {import('express').Request} req - Express request object containing the category ID in params.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response confirming deletion or an error message.
 *
 * @example
 * // URL params example
 * /categories/64f1c...
 *
 * // Success response example
 * {
 *   "ok": true
 * }
 */
export async function deleteCategory(req, res) {
    const category = await Category.findByIdAndDelete(req.params.id).lean();
    if (!category) return res.status(404).json({ message: 'Category not found' });
    return res.json({ ok: true });
}