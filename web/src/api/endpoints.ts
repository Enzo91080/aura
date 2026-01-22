/**
 * @file endpoint.ts
 * @description Frontend API wrapper functions.
 * Provides typed helper functions for interacting with backend endpoints
 * related to categories, products, tables, orders, and uploads.
 * @module api/endpoints
 */

import { api } from './client';
import type { Category, Product, Order, OrderStatus, Table, Reservation, TimeSlotsConfig, CreateReservationPayload } from './types';

/**
 * Fetch all categories.
 *
 * @async
 * @function fetchCategories
 * @returns {Promise<Category[]>} List of categories.
 */
export async function fetchCategories(): Promise<Category[]> {
  const res = await api.get('/api/categories');
  return res.data.categories;
}

/**
 * Create a new category.
 *
 * @async
 * @function createCategory
 * @param {Partial<Category>} payload - Category data.
 * @returns {Promise<Category>} Created category.
 */
export async function createCategory(payload: Partial<Category>) {
  const res = await api.post('/api/categories', payload);
  return res.data.category as Category;
}

/**
 * Update an existing category.
 *
 * @async
 * @function updateCategory
 * @param {string} id - Category ID.
 * @param {Partial<Category>} payload - Updated category data.
 * @returns {Promise<Category>} Updated category.
 */
export async function updateCategory(id: string, payload: Partial<Category>) {
  const res = await api.put(`/api/categories/${id}`, payload);
  return res.data.category as Category;
}

/**
 * Delete a category by ID.
 *
 * @async
 * @function deleteCategory
 * @param {string} id - Category ID.
 * @returns {Promise<void>}
 */
export async function deleteCategory(id: string) {
  await api.delete(`/api/categories/${id}`);
}

/**
 * Fetch products, optionally filtered by category.
 *
 * @async
 * @function fetchProducts
 * @param {string} [categoryId] - Optional category ID.
 * @returns {Promise<Product[]>} List of products.
 */
export async function fetchProducts(categoryId?: string): Promise<Product[]> {
  const res = await api.get('/api/products', { params: categoryId ? { categoryId } : {} });
  return res.data.products;
}

/**
 * Create a new product.
 *
 * @async
 * @function createProduct
 * @param {Partial<Product>} payload - Product data.
 * @returns {Promise<Product>} Created product.
 */
export async function createProduct(payload: Partial<Product>) {
  const res = await api.post('/api/products', payload);
  return res.data.product as Product;
}

/**
 * Update an existing product.
 *
 * @async
 * @function updateProduct
 * @param {string} id - Product ID.
 * @param {Partial<Product>} payload - Updated product data.
 * @returns {Promise<Product>} Updated product.
 */
export async function updateProduct(id: string, payload: Partial<Product>) {
  const res = await api.put(`/api/products/${id}`, payload);
  return res.data.product as Product;
}

/**
 * Delete a product by ID.
 *
 * @async
 * @function deleteProduct
 * @param {string} id - Product ID.
 * @returns {Promise<void>}
 */
export async function deleteProduct(id: string) {
  await api.delete(`/api/products/${id}`);
}

export async function fetchPinnedProducts(): Promise<Product[]> {
  const res = await api.get('/api/products/pinned');
  return res.data.products;
}

export async function togglePinProduct(id: string): Promise<Product> {
  const res = await api.patch(`/api/products/${id}/pin`);
  return res.data.product;
}

/**
 * Unpin all products at once.
 *
 * @async
 * @function unpinAllProducts
 * @returns {Promise<{ ok: boolean; unpinnedCount: number }>} Result with count of unpinned products.
 */
export async function unpinAllProducts(): Promise<{ ok: boolean; unpinnedCount: number }> {
  const res = await api.post('/api/products/unpin-all');
  return res.data;
}

/**
 * Fetch restaurant tables.
 *
 * @async
 * @function fetchTables
 * @param {boolean} [isActive] - Optional active filter.
 * @returns {Promise<Table[]>} List of tables.
 */
export async function fetchTables(isActive?: boolean): Promise<Table[]> {
  const params = isActive !== undefined ? { isActive: String(isActive) } : {};
  const res = await api.get('/api/tables', { params });
  return res.data.tables;
}

/**
 * Create a new table.
 *
 * @async
 * @function createTable
 * @param {Partial<Table>} payload - Table data.
 * @returns {Promise<Table>} Created table.
 */
export async function createTable(payload: Partial<Table>) {
  const res = await api.post('/api/tables', payload);
  return res.data.table as Table;
}

/**
 * Update an existing table.
 *
 * @async
 * @function updateTable
 * @param {string} id - Table ID.
 * @param {Partial<Table>} payload - Updated table data.
 * @returns {Promise<Table>} Updated table.
 */
export async function updateTable(id: string, payload: Partial<Table>) {
  const res = await api.put(`/api/tables/${id}`, payload);
  return res.data.table as Table;
}

/**
 * Delete a table by ID.
 *
 * @async
 * @function deleteTable
 * @param {string} id - Table ID.
 * @returns {Promise<void>}
 */
export async function deleteTable(id: string) {
  await api.delete(`/api/tables/${id}`);
}

/**
 * Upload an image file.
 *
 * @async
 * @function uploadImage
 * @param {File} file - Image file to upload.
 * @returns {Promise<string>} Uploaded image URL.
 */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await api.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res.data.imageUrl as string;
}

/**
 * Fetch orders, optionally filtered by status.
 *
 * @async
 * @function fetchOrders
 * @param {OrderStatus} [status] - Optional order status filter.
 * @returns {Promise<Order[]>} List of orders.
 */
export async function fetchOrders(status?: OrderStatus): Promise<Order[]> {
  const res = await api.get('/api/orders', { params: status ? { status } : {} });
  return res.data.orders;
}

/**
 * Update the status of an order.
 *
 * @async
 * @function updateOrderStatus
 * @param {string} id - Order ID.
 * @param {OrderStatus} status - New order status.
 * @returns {Promise<Order>} Updated order.
 */
export async function updateOrderStatus(id: string, status: OrderStatus) {
  const res = await api.patch(`/api/orders/${id}/status`, { status });
  return res.data.order as Order;
}

/**
 * Payload for creating an order.
 *
 * @typedef {Object} CreateOrderPayload
 * @property {string} tableId - Table ID.
 * @property {string} [note] - Optional order note.
 * @property {Array<{ productId: string, qty: number }>} items - Ordered items.
 */
export type CreateOrderPayload = {
  tableId: string;
  note?: string;
  items: Array<{ productId: string; qty: number }>;
};

/**
 * Create a new order.
 *
 * @async
 * @function createOrder
 * @param {CreateOrderPayload} payload - Order creation payload.
 * @returns {Promise<Order>} Created order.
 */
export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const res = await api.post('/api/orders', payload);
  return res.data.order as Order;
}

/**
 * Fetch a single order by ID.
 *
 * @async
 * @function getOrder
 * @param {string} id - Order ID.
 * @returns {Promise<Order>} Order data.
 */
export async function getOrder(id: string): Promise<Order> {
  const res = await api.get(`/api/orders/${id}`);
  return res.data.order as Order;
}

/**
 * Active order representation for public tracking screens.
 *
 * @typedef {Object} ActiveOrder
 * @property {string} _id - Order ID.
 * @property {string} tableId - Table ID.
 * @property {string} tableName - Table name.
 * @property {'NEW'|'PREPARING'|'READY'} status - Current order status.
 * @property {string} createdAt - Creation timestamp.
 *//**
 * Active order representation for public tracking screens.
 *
 * @typedef {Object} ActiveOrder
 * @property {string} _id - Order ID.
 * @property {string} tableId - Table ID.
 * @property {string} tableName - Table name.
 * @property {'NEW'|'PREPARING'|'READY'} status - Current order status.
 * @property {string} createdAt - Creation timestamp.
 */
export type ActiveOrder = {
  _id: string;
  tableId: string;
  tableName: string;
  status: 'NEW' | 'PREPARING' | 'READY';
  createdAt: string;
};

/**
 * Fetch active orders for public display.
 *
 * @async
 * @function fetchActiveOrders
 * @returns {Promise<ActiveOrder[]>} List of active orders.
 */
export async function fetchActiveOrders(): Promise<ActiveOrder[]> {
  const res = await api.get('/api/orders/active');
  return res.data.orders as ActiveOrder[];
}

// ═══════════════════════════════════════════════════════════════
// RESERVATIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Fetch available time slots configuration.
 */
export async function fetchTimeSlots(): Promise<TimeSlotsConfig> {
  const res = await api.get('/api/reservations/time-slots');
  return res.data;
}

/**
 * Fetch available tables for a given date, time slot, and party size.
 */
export async function fetchAvailableTables(
  date: string, 
  timeSlot: string, 
  partySize?: number
): Promise<Table[]> {
  const params: Record<string, string> = { date, timeSlot };
  if (partySize) params.partySize = String(partySize);
  const res = await api.get('/api/reservations/available-tables', { params });
  return res.data;
}

/**
 * Create a new reservation.
 */
export async function createReservation(payload: CreateReservationPayload): Promise<Reservation> {
  const res = await api.post('/api/reservations', payload);
  return res.data;
}

/**
 * Cancel a reservation (public - requires phone verification).
 */
export async function cancelReservation(id: string, phone: string): Promise<{ message: string; reservation: Reservation }> {
  const res = await api.post(`/api/reservations/${id}/cancel`, { phone });
  return res.data;
}

/**
 * Fetch all reservations (admin).
 */
export async function fetchReservations(params?: { date?: string; status?: string; tableId?: string }): Promise<Reservation[]> {
  const res = await api.get('/api/reservations', { params });
  return res.data;
}

/**
 * Fetch reservations for a specific date.
 */
export async function fetchReservationsByDate(date: string): Promise<Reservation[]> {
  const res = await api.get(`/api/reservations/date/${date}`);
  return res.data;
}

/**
 * Fetch reservations calendar (count by date).
 */
export async function fetchReservationsCalendar(startDate: string, endDate: string): Promise<Record<string, number>> {
  const res = await api.get('/api/reservations/calendar', { params: { startDate, endDate } });
  return res.data;
}

/**
 * Update reservation status (admin).
 */
export async function updateReservationStatus(id: string, status: string): Promise<Reservation> {
  const res = await api.patch(`/api/reservations/${id}/status`, { status });
  return res.data;
}

/**
 * Update a reservation (admin).
 */
export async function updateReservation(id: string, payload: Partial<Reservation>): Promise<Reservation> {
  const res = await api.put(`/api/reservations/${id}`, payload);
  return res.data;
}

/**
 * Delete a reservation (admin).
 */
export async function deleteReservation(id: string): Promise<void> {
  await api.delete(`/api/reservations/${id}`);
}
