/**
 * @file tablesController.js
 * @description Controller responsible for managing tables.
 * @module controllers/tablesController
 */

import { Table } from '../models/Table.js';

/**
 * Retrieve the list of all tables.
 *
 * Tables are sorted by `sortOrder` first and then by `name`.
 * Can be filtered by `isActive` query parameter.
 *
 * @async
 * @function listTables
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the list of tables.
 */
export async function listTables(req, res) {
    const { isActive } = req.query;
    const query = {};
    if (isActive !== undefined) {
        query.isActive = isActive === 'true';
    }
    const tables = await Table.find(query).sort({ sortOrder: 1, name: 1 }).lean();
    return res.json({ tables });
}

/**
 * Retrieve a single table by ID.
 *
 * @async
 * @function getTable
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the table or error.
 */
export async function getTable(req, res) {
    const table = await Table.findById(req.params.id).lean();
    if (!table) return res.status(404).json({ message: 'Table not found' });
    return res.json({ table });
}

/**
 * Create a new table.
 *
 * @async
 * @function createTable
 * @param {import('express').Request} req - Express request object containing table data in the body.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the created table.
 */
export async function createTable(req, res) {
    const { name, capacity, isActive, sortOrder } = req.body;
    
    // Check if table name already exists
    const existing = await Table.findOne({ name: name.trim() }).lean();
    if (existing) {
        return res.status(400).json({ message: 'Une table avec ce nom existe déjà' });
    }
    
    const table = await Table.create({
        name: name.trim(),
        capacity: capacity ?? 4,
        isActive: isActive ?? true,
        sortOrder: sortOrder ?? 0
    });
    return res.status(201).json({ table });
}

/**
 * Update an existing table.
 *
 * @async
 * @function updateTable
 * @param {import('express').Request} req - Express request object containing the table ID in params and update data in the body.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response containing the updated table or an error message.
 */
export async function updateTable(req, res) {
    const { name } = req.body;
    
    // If name is being changed, check for duplicates
    if (name) {
        const existing = await Table.findOne({ 
            name: name.trim(), 
            _id: { $ne: req.params.id } 
        }).lean();
        if (existing) {
            return res.status(400).json({ message: 'Une table avec ce nom existe déjà' });
        }
    }
    
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!table) return res.status(404).json({ message: 'Table not found' });
    return res.json({ table });
}

/**
 * Delete a table by its ID.
 *
 * @async
 * @function deleteTable
 * @param {import('express').Request} req - Express request object containing the table ID in params.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<import('express').Response>} JSON response confirming deletion or an error message.
 */
export async function deleteTable(req, res) {
    const table = await Table.findByIdAndDelete(req.params.id).lean();
    if (!table) return res.status(404).json({ message: 'Table not found' });
    return res.json({ ok: true });
}
