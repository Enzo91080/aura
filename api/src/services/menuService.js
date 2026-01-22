/**
 * @file menuService.js
 * @description Service layer for managing menu entities: categories and products.
 * Provides CRUD operations with proper error handling.
 * @module services/menuService
 */

import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";

/**
 * Retrieve all categories, sorted by sortOrder and name.
 *
 * @async
 * @function listCategories
 * @returns {Promise<Category[]>} List of categories.
 */
export async function listCategories() {
    return Category.find().sort({ sortOrder: 1, name: 1 });
}

/**
 * Create a new category.
 *
 * @async
 * @function createCategory
 * @param {object} data - Category data.
 * @param {string} data.name - Name of the category.
 * @param {number} [data.sortOrder=0] - Optional sort order.
 * @returns {Promise<Category>} The created category document.
 */
export async function createCategory(data) {
    return Category.create(data);
}

/**
 * Update a category by its ID.
 *
 * @async
 * @function updateCategory
 * @param {string} id - Category ID.
 * @param {object} data - Updated category data.
 * @returns {Promise<Category>} The updated category document.
 * @throws {HttpError} Throws 404 if the category is not found.
 */
export async function updateCategory(id, data) {
    const updated = await Category.findByIdAndUpdate(id, data, { new: true });
    if (!updated) throw new HttpError(404, "Catégorie introuvable");
    return updated;
}

/**
 * Delete a category by its ID.
 * Also deletes all products linked to the category.
 *
 * @async
 * @function deleteCategory
 * @param {string} id - Category ID.
 * @returns {Promise<void>}
 * @throws {HttpError} Throws 404 if the category is not found.
 */
export async function deleteCategory(id) {
    const cat = await Category.findById(id);
    if (!cat) throw new HttpError(404, "Catégorie introuvable");
    await Product.deleteMany({ categoryId: id });
    await cat.deleteOne();
}

/**
 * Retrieve all products, sorted by creation date descending.
 *
 * @async
 * @function listProducts
 * @returns {Promise<Product[]>} List of products.
 */
export async function listProducts() {
    return Product.find().sort({ createdAt: -1 });
}

/**
 * Create a new product.
 *
 * @async
 * @function createProduct
 * @param {object} data - Product data.
 * @param {string} data.name - Product name.
 * @param {string} [data.description] - Optional description.
 * @param {number} data.priceCents - Product price in cents.
 * @param {string} data.categoryId - Associated category ID.
 * @param {boolean} [data.isAvailable=true] - Availability status.
 * @returns {Promise<Product>} The created product document.
 */
export async function createProduct(data) {
    return Product.create(data);
}

/**
 * Update a product by its ID.
 *
 * @async
 * @function updateProduct
 * @param {string} id - Product ID.
 * @param {object} data - Updated product data.
 * @returns {Promise<Product>} The updated product document.
 * @throws {HttpError} Throws 404 if the product is not found.
 */
export async function updateProduct(id, data) {
    const updated = await Product.findByIdAndUpdate(id, data, { new: true });
    if (!updated) throw new HttpError(404, "Produit introuvable");
    return updated;
}

/**
 * Delete a product by its ID.
 *
 * @async
 * @function deleteProduct
 * @param {string} id - Product ID.
 * @returns {Promise<void>}
 * @throws {HttpError} Throws 404 if the product is not found.
 */
export async function deleteProduct(id) {
    const prod = await Product.findById(id);
    if (!prod) throw new HttpError(404, "Produit introuvable");
    await prod.deleteOne();
}