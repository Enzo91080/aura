/**
 * Middleware factory that validates the request body using a Zod schema.
 *
 * On validation failure, responds with a 400 status and a detailed list
 * of validation issues. On success, replaces `req.body` with the
 * parsed and sanitized data.
 *
 * @function validateBody
 * @param {import('zod').ZodSchema} schema - Zod schema used to validate the request body.
 * @returns {import('express').RequestHandler} Express middleware performing body validation.
 *
 * @example
 * // Usage in routes
 * router.post(
 *   '/products',
 *   validateBody(createProductSchema),
 *   controller.createProduct
 * );
 */
export function validateBody(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                message: 'Validation error',
                issues: result.error.issues.map(i => ({ path: i.path.join('.'), message: i.message }))
            });
        }
        req.body = result.data;
        return next();
    };
}