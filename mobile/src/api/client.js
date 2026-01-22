/**
 * @file api.js
 * @description Axios HTTP client and API service functions for Smart Café.
 * Handles communication with the backend REST API and normalizes network errors.
 * @module services/api
 */
import axios from 'axios';

/**
 * Base URL of the backend API.
 * Defaults to localhost in development environment.
 *
 * @constant {string}
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000';

/**
 * Preconfigured Axios instance used for all API requests.
 *
 * @constant
 */
export const api = axios.create({
  baseURL: API_URL,
  timeout: 8000
});

/**
 * Normalize Axios errors into a consistent error object.
 *
 * This helper extracts the HTTP status code and error message
 * from an Axios error response in order to provide a unified
 * error handling mechanism across the application.
 *
 * @function normalizeError
 * @param {any} e - Raw error object thrown by Axios.
 * @returns {{ status: number | undefined, message: string }} Normalized error object.
 *
 * @example
 * {
 *   "status": 404,
 *   "message": "Resource not found"
 * }
 */
function normalizeError(e) {
  const status = e?.response?.status;
  const message =
    e?.response?.data?.message ||
    e?.message ||
    'Erreur réseau';
  return { status, message };
}

/**
 * Retrieve the list of product categories.
 *
 * @async
 * @function fetchCategories
 * @returns {Promise<Array>} List of categories.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 *
 * @example
 * // Success response example
 * [
 *   {
 *     "_id": "64f1c...",
 *     "name": "Boissons",
 *     "sortOrder": 1
 *   }
 * ]
 */
export async function fetchCategories() {
  try {
    const r = await api.get('/api/categories');
    return r.data.categories || [];
  } catch (e) {
    throw normalizeError(e);
  }
}

/**
 * Retrieve the list of available products.
 *
 * @async
 * @function fetchProducts
 * @returns {Promise<Array>} List of products.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 *
 * @example
 * // Success response example
 * [
 *   {
 *     "_id": "64f1c...",
 *     "name": "Café Latte",
 *     "price": 4.5,
 *     "category": "Boissons",
 *     "available": true
 *   }
 * ]
 */
export async function fetchProducts() {
  try {
    const r = await api.get('/api/products');
    return r.data.products || [];
  } catch (e) {
    throw normalizeError(e);
  }
}

/**
 * Retrieve the list of tables.
 *
 * Optionally filters tables based on their active status.
 *
 * @async
 * @function fetchTables
 * @param {boolean} [isActive=true] - Filter tables by active status.
 * @returns {Promise<Array>} List of tables.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 *
 * @example
 * // Request example
 * fetchTables(true)
 *
 * // Success response example
 * [
 *   {
 *     "_id": "64f1c...",
 *     "number": 12,
 *     "isActive": true
 *   }
 * ]
 */
export async function fetchTables(isActive = true) {
  try {
    const r = await api.get('/api/tables', { params: { isActive: String(isActive) } });
    return r.data.tables || [];
  } catch (e) {
    throw normalizeError(e);
  }
}

/**
 * Create a new order.
 *
 * @async
 * @function createOrder
 * @param {Object} payload - Order creation payload.
 * @returns {Promise<Object>} Created order.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 *
 * @example
 * // Request body example
 * {
 *   "tableId": "64f1c...",
 *   "products": [
 *     { "productId": "64f1c...", "quantity": 2 }
 *   ]
 * }
 *
 * // Success response example
 * {
 *   "_id": "64f2a...",
 *   "status": "EN_ATTENTE",
 *   "totalPrice": 9
 * }
 */
export async function createOrder(payload) {
  try {
    const r = await api.post('/api/orders', payload);
    return r.data.order;
  } catch (e) {
    throw normalizeError(e);
  }
}

/**
 * Retrieve a single order by its ID.
 *
 * @async
 * @function getOrder
 * @param {string} id - Order identifier.
 * @returns {Promise<Object>} Order details.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 *
 * @example
 * // URL example
 * /api/orders/64f2a...
 *
 * // Success response example
 * {
 *   "_id": "64f2a...",
 *   "status": "EN_PREPARATION",
 *   "totalPrice": 12.5
 * }
 */
export async function getOrder(id) {
  try {
    const r = await api.get(`/api/orders/${id}`);
    return r.data.order;
  } catch (e) {
    throw normalizeError(e);
  }
}

// ═══════════════════════════════════════════════════════════════
//  RESERVATION ENDPOINTS
// ═══════════════════════════════════════════════════════════════

/**
 * Fetch available time slots for reservations.
 *
 * @async
 * @function fetchTimeSlots
 * @returns {Promise<{ lunchSlots: string[], dinnerSlots: string[] }>} Available time slots.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 */
export async function fetchTimeSlots() {
  try {
    const r = await api.get('/api/reservations/time-slots');
    return r.data;
  } catch (e) {
    throw normalizeError(e);
  }
}

/**
 * Fetch tables available for a given date, time slot, and party size.
 *
 * @async
 * @function fetchAvailableTables
 * @param {string} date - Date in YYYY-MM-DD format.
 * @param {string} timeSlot - Time slot (e.g., "12:00").
 * @param {number} partySize - Number of guests.
 * @returns {Promise<Array>} List of available tables.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 */
export async function fetchAvailableTables(date, timeSlot, partySize) {
  try {
    const r = await api.get('/api/reservations/available-tables', {
      params: { date, timeSlot, partySize: String(partySize) }
    });
    // API returns array directly, not { tables: [...] }
    return Array.isArray(r.data) ? r.data : (r.data.tables || []);
  } catch (e) {
    throw normalizeError(e);
  }
}

/**
 * Create a new reservation.
 *
 * @async
 * @function createReservation
 * @param {Object} payload - Reservation payload.
 * @param {string} payload.tableId - Table ID.
 * @param {string} payload.customerName - Customer name.
 * @param {string} payload.customerPhone - Customer phone.
 * @param {string} payload.date - Date in YYYY-MM-DD format.
 * @param {string} payload.timeSlot - Time slot.
 * @param {number} payload.partySize - Number of guests.
 * @returns {Promise<Object>} Created reservation.
 *
 * @throws {{ status: number | undefined, message: string }} Normalized API error.
 */
export async function createReservation(payload) {
  try {
    const r = await api.post('/api/reservations', payload);
    // API returns reservation directly, not { reservation: {...} }
    return r.data.reservation || r.data;
  } catch (e) {
    throw normalizeError(e);
  }
}
