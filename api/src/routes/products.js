/**
 * @file product.js
 * @description Routes for managing products in the menu.
 * Supports listing, creation, update, and deletion of products.
 * Uses JWT authentication, role-based access control, and request validation.
 * @module routes/product
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { listProducts, createProduct, updateProduct, deleteProduct, listPinnedProducts, togglePinProduct, unpinAllProducts } from '../controllers/productsController.js';

const router = Router();

/**
 * Zod schema used to validate product request body.
 *
 * @constant
 * @type {z.ZodObject}
 */
const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().default(''),
  priceCents: z.number().int().nonnegative(),
  categoryId: z.string().min(1),
  isAvailable: z.boolean().optional().default(true),
  imageUrl: z.string().optional().default('')
});

/**
 * GET /
 *
 * Retrieve a list of all products.
 * Can optionally filter by category using query parameter `categoryId`.
 *
 * @name GET /products
 * @function
 * @controller listProducts
 */
router.get('/', listProducts);

/**
 * GET /pinned
 *
 * Retrieve pinned products for homepage showcase.
 * Returns up to 3 products that are pinned and available.
 *
 * @name GET /products/pinned
 * @function
 * @controller listPinnedProducts
 */
router.get('/pinned', listPinnedProducts);

/**
 * POST /
 *
 * Create a new product.
 * Requires authentication and MANAGER role.
 *
 * @name POST /products
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), validateBody(productSchema)
 * @controller createProduct
 */
router.post('/', requireAuth(), requireRole('MANAGER'), validateBody(productSchema), createProduct);

/**
 * PUT /:id
 *
 * Update an existing product by ID.
 * Requires authentication and MANAGER role.
 *
 * @name PUT /products/:id
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), validateBody(productSchema.partial())
 * @controller updateProduct
 */
router.put('/:id', requireAuth(), requireRole('MANAGER'), validateBody(productSchema.partial()), updateProduct);

/**
 * DELETE /:id
 *
 * Delete a product by ID.
 * Requires authentication and MANAGER role.
 *
 * @name DELETE /products/:id
 * @function
 * @middleware requireAuth(), requireRole('MANAGER')
 * @controller deleteProduct
 */
router.delete('/:id', requireAuth(), requireRole('MANAGER'), deleteProduct);

/**
 * PATCH /:id/pin
 *
 * Toggle the pinned status of a product.
 * Requires authentication and MANAGER role.
 * Maximum 3 products can be pinned at a time.
 *
 * @name PATCH /products/:id/pin
 * @function
 * @middleware requireAuth(), requireRole('MANAGER')
 * @controller togglePinProduct
 */
router.patch('/:id/pin', requireAuth(), requireRole('MANAGER'), togglePinProduct);

/**
 * POST /unpin-all
 *
 * Unpin all products at once.
 * Requires authentication and MANAGER role.
 *
 * @name POST /products/unpin-all
 * @function
 * @middleware requireAuth(), requireRole('MANAGER')
 * @controller unpinAllProducts
 */
router.post('/unpin-all', requireAuth(), requireRole('MANAGER'), unpinAllProducts);

export default router;