/**
 * @file User.js
 * @description Mongoose model representing an application user.
 * Users have authentication credentials and assigned roles for access control.
 * @module models/User
 */

import mongoose from 'mongoose';


/**
 * Mongoose schema defining a user.
 *
 * @typedef {Object} UserDocument
 * @property {string} email - User email (unique, lowercase, trimmed).
 * @property {string} passwordHash - Hashed password of the user.
 * @property {'MANAGER'|'STAFF'} role - Role of the user for access control.
 * @property {Date} createdAt - Creation timestamp.
 * @property {Date} updatedAt - Last update timestamp.
 */
const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: ['MANAGER', 'STAFF'] }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);