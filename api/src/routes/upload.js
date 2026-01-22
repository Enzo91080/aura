/**
 * @file upload.js
 * @description Routes for handling file uploads (images).
 * Uses multer for multipart form data handling.
 * @module routes/upload
 */

import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { randomUUID } from 'crypto';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();

/**
 * Configure multer storage for product images.
 * Files are stored in the 'uploads' directory with unique names.
 */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const uniqueName = `${randomUUID()}${ext}`;
        cb(null, uniqueName);
    }
});

/**
 * File filter to only accept image files.
 */
const fileFilter = (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Type de fichier non autorisé. Formats acceptés: JPG, PNG, GIF, WEBP'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    }
});

/**
 * POST /
 *
 * Upload an image file.
 * Requires authentication and MANAGER role.
 *
 * @name POST /upload
 * @function
 * @middleware requireAuth(), requireRole('MANAGER'), multer
 * @returns {Object} JSON response containing the image URL
 */
router.post(
    '/',
    requireAuth(),
    requireRole('MANAGER'),
    upload.single('image'),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({ message: 'Aucun fichier fourni' });
        }
        const imageUrl = `/uploads/${req.file.filename}`;
        return res.status(201).json({ imageUrl });
    }
);

/**
 * Error handler for multer errors.
 */
router.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'Fichier trop volumineux. Taille max: 5MB' });
        }
        return res.status(400).json({ message: err.message });
    }
    if (err) {
        return res.status(400).json({ message: err.message });
    }
    next();
});

export default router;
