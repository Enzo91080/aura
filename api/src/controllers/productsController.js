/**
 * @file productsController.js
 * @description Controller responsible for managing products.
 * Provides CRUD operations and optional filtering by category.
 * @module controllers/productsController
 */
import { Product } from '../models/Product.js';

/**
 * Retrieve a list of products.
 *
 * Products can be optionally filtered by category using the `categoryId` query parameter.
 * Results are sorted alphabetically by product name.
 *
 * @async
 * @function listProducts
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the list of products.
 *
 * @example
 * // Query example
 * /products?categoryId=64f1c...
 */
export async function listProducts(req, res) {
    const { categoryId } = req.query;
    const query = {};
    if (categoryId) query.categoryId = categoryId;
    const products = await Product.find(query).sort({ name: 1 }).lean();
    return res.json({ products });
}

/**
 * Create a new product.
 *
 * @async
 * @function createProduct
 * @param {import('express').Request} req - Express request object containing product data.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the created product.
 *
 * @example
 * // Request body example
 * {
 *   "categoryId": "64f1c...",
 *   "name": "Cheeseburger",
 *   "priceCents": 1299,
 *   "isAvailable": true
 * }
 */
export async function createProduct(req, res) {
    const product = await Product.create(req.body);
    return res.status(201).json({ product });
}

/**
 * Update an existing product.
 *
 * @async
 * @function updateProduct
 * @param {import('express').Request} req - Express request object containing product ID in params and update data in the body.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the updated product or an error message.
 */
export async function updateProduct(req, res) {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ product });
}

/**
 * Delete a product by its ID.
 *
 * @async
 * @function deleteProduct
 * @param {import('express').Request} req - Express request object containing product ID in params.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response confirming deletion or an error message.
 *
 * @example
 * // Success response example
 * {
 *   "ok": true
 * }
 */
export async function deleteProduct(req, res) {
    const product = await Product.findByIdAndDelete(req.params.id).lean();
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ ok: true });
}

/**
 * Retrieve pinned products for homepage showcase.
 * Returns up to 3 products that are pinned, available, and have an image.
 *
 * @async
 * @function listPinnedProducts
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing pinned products.
 */
export async function listPinnedProducts(req, res) {
    const products = await Product.find({ 
        isPinned: true, 
        isAvailable: true,
        imageUrl: { $ne: '' }
    })
    .sort({ updatedAt: -1 })
    .limit(3)
    .lean();
    return res.json({ products });
}

/**
 * Toggle the pinned status of a product.
 * Enforces a maximum of 3 pinned products.
 *
 * @async
 * @function togglePinProduct
 * @param {import('express').Request} req - Express request object containing product ID.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the updated product.
 */
export async function togglePinProduct(req, res) {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    // If trying to pin, check the limit
    if (!product.isPinned) {
        const pinnedCount = await Product.countDocuments({ isPinned: true });
        if (pinnedCount >= 3) {
            return res.status(400).json({ 
                message: 'Maximum 3 produits peuvent être épinglés. Retirez un produit épinglé d\'abord.' 
            });
        }
    }
    
    product.isPinned = !product.isPinned;
    await product.save();
    
    return res.json({ product: product.toObject() });
}

/**
 * Unpin all products at once.
 * Resets the isPinned flag to false for all products.
 *
 * @async
 * @function unpinAllProducts
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response with the count of unpinned products.
 */
export async function unpinAllProducts(req, res) {
    const result = await Product.updateMany(
        { isPinned: true },
        { $set: { isPinned: false } }
    );
    return res.json({ ok: true, unpinnedCount: result.modifiedCount });
}