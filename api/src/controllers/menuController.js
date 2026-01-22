/**
 * @file menuController.js
 * @description Controller responsible for managing menu categories and products.
 * Includes request validation schemas and CRUD operations.
 * @module controllers/menuController
 */

import { z } from "zod";
import * as menuService from "../services/menuService.js";

/**
 * Zod schema used to validate category creation payload.
 *
 * @constant
 * @type {z.ZodObject}
 */
export const createCategorySchema = z.object({
    name: z.string().min(1),
    sortOrder: z.number().int().optional().default(0)
});

/**
 * Zod schema used to validate category update payload.
 *
 * All fields are optional.
 *
 * @constant
 * @type {z.ZodObject}
 */
export const updateCategorySchema = createCategorySchema.partial();

/**
 * Zod schema used to validate product creation payload.
 *
 * @constant
 * @type {z.ZodObject}
 */
export const createProductSchema = z.object({
    categoryId: z.string().min(1),
    name: z.string().min(1),
    description: z.string().optional().default(""),
    priceCents: z.number().int().min(0),
    isAvailable: z.boolean().optional().default(true)
});

/**
 * Zod schema used to validate product update payload.
 *
 * All fields are optional.
 *
 * @constant
 * @type {z.ZodObject}
 */
export const updateProductSchema = createProductSchema.partial();

/**
 * Retrieve all menu categories.
 *
 * @async
 * @function getCategories
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the list of categories.
 */
export async function getCategories(req, res, next) {
    try {
        const data = await menuService.listCategories();
        res.json({ categories: data });
    } catch (e) { next(e); }
}

/**
 * Create a new menu category.
 *
 * @async
 * @function postCategory
 * @param {import('express').Request} req - Express request object containing category data.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the created category.
 */
export async function postCategory(req, res, next) {
    try {
        const created = await menuService.createCategory(req.body);
        res.status(201).json({ category: created });
    } catch (e) { next(e); }
}

/**
 * Update an existing menu category.
 *
 * @async
 * @function putCategory
 * @param {import('express').Request} req - Express request object containing category ID in params and update data in the body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the updated category.
 */
export async function putCategory(req, res, next) {
    try {
        const updated = await menuService.updateCategory(req.params.id, req.body);
        res.json({ category: updated });
    } catch (e) { next(e); }
}

/**
 * Delete a menu category by its ID.
 *
 * @async
 * @function deleteCategory
 * @param {import('express').Request} req - Express request object containing category ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a 204 No Content response on success.
 */
export async function deleteCategory(req, res, next) {
    try {
        await menuService.deleteCategory(req.params.id);
        res.status(204).send();
    } catch (e) { next(e); }
}

/**
 * Retrieve all menu products.
 *
 * @async
 * @function getProducts
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the list of products.
 */
export async function getProducts(req, res, next) {
    try {
        const data = await menuService.listProducts();
        res.json({ products: data });
    } catch (e) { next(e); }
}

/**
 * Create a new menu product.
 *
 * @async
 * @function postProduct
 * @param {import('express').Request} req - Express request object containing product data.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the created product.
 */
export async function postProduct(req, res, next) {
    try {
        const created = await menuService.createProduct(req.body);
        res.status(201).json({ product: created });
    } catch (e) { next(e); }
}

/**
 * Update an existing menu product.
 *
 * @async
 * @function putProduct
 * @param {import('express').Request} req - Express request object containing product ID in params and update data in the body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a JSON response containing the updated product.
 */
export async function putProduct(req, res, next) {
    try {
        const updated = await menuService.updateProduct(req.params.id, req.body);
        res.json({ product: updated });
    } catch (e) { next(e); }
}

/**
 * Delete a menu product by its ID.
 *
 * @async
 * @function deleteProduct
 * @param {import('express').Request} req - Express request object containing product ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Sends a 204 No Content response on success.
 */
export async function deleteProduct(req, res, next) {
    try {
        await menuService.deleteProduct(req.params.id);
        res.status(204).send();
    } catch (e) { next(e); }
}