/**
 * @file menu.js
 * @description Routes for menu management, including categories and products.
 * Public endpoints are available for listing, while manager endpoints
 * require authentication and MANAGER role. Uses request validation via Zod.
 * @module routes/menu
 */

import { Router } from "express";
import { validateBody } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import {
    getCategories,
    postCategory,
    putCategory,
    deleteCategory,
    getProducts,
    postProduct,
    putProduct,
    deleteProduct,
    createCategorySchema,
    updateCategorySchema,
    createProductSchema,
    updateProductSchema
} from "../controllers/menuController.js";

export const menuRouter = Router();

/**
 * GET /categories
 *
 * Public endpoint returning all categories.
 *
 * @name GET /menu/categories
 * @function
 * @controller getCategories
 */
menuRouter.get("/categories", getCategories);

/**
 * GET /products
 *
 * Public endpoint returning all products.
 *
 * @name GET /menu/products
 * @function
 * @controller getProducts
 */
menuRouter.get("/products", getProducts);

/**
 * POST /categories
 *
 * Create a new category.
 * Requires authentication and MANAGER role.
 *
 * @name POST /menu/categories
 * @function
 * @middleware requireAuth, requireRole("MANAGER"), validateBody(createCategorySchema)
 * @controller postCategory
 */
menuRouter.post(
    "/categories",
    requireAuth,
    requireRole("MANAGER"),
    validateBody(createCategorySchema),
    postCategory
);

/**
 * PUT /categories/:id
 *
 * Update an existing category by ID.
 * Requires authentication and MANAGER role.
 *
 * @name PUT /menu/categories/:id
 * @function
 * @middleware requireAuth, requireRole("MANAGER"), validateBody(updateCategorySchema)
 * @controller putCategory
 */
menuRouter.put(
    "/categories/:id",
    requireAuth,
    requireRole("MANAGER"),
    validateBody(updateCategorySchema),
    putCategory
);

/**
 * DELETE /categories/:id
 *
 * Delete a category by ID.
 * Requires authentication and MANAGER role.
 *
 * @name DELETE /menu/categories/:id
 * @function
 * @middleware requireAuth, requireRole("MANAGER")
 * @controller deleteCategory
 */
menuRouter.delete(
    "/categories/:id",
    requireAuth,
    requireRole("MANAGER"),
    deleteCategory
);

/**
 * POST /products
 *
 * Create a new product.
 * Requires authentication and MANAGER role.
 *
 * @name POST /menu/products
 * @function
 * @middleware requireAuth, requireRole("MANAGER"), validateBody(createProductSchema)
 * @controller postProduct
 */
menuRouter.post(
    "/products",
    requireAuth,
    requireRole("MANAGER"),
    validateBody(createProductSchema),
    postProduct
);

/**
 * PUT /products/:id
 *
 * Update an existing product by ID.
 * Requires authentication and MANAGER role.
 *
 * @name PUT /menu/products/:id
 * @function
 * @middleware requireAuth, requireRole("MANAGER"), validateBody(updateProductSchema)
 * @controller putProduct
 */
menuRouter.put(
    "/products/:id",
    requireAuth,
    requireRole("MANAGER"),
    validateBody(updateProductSchema),
    putProduct
);

/**
 * DELETE /products/:id
 *
 * Delete a product by ID.
 * Requires authentication and MANAGER role.
 *
 * @name DELETE /menu/products/:id
 * @function
 * @middleware requireAuth, requireRole("MANAGER")
 * @controller deleteProduct
 */
menuRouter.delete(
    "/products/:id",
    requireAuth,
    requireRole("MANAGER"),
    deleteProduct
);