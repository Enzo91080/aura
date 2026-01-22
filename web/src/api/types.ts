/**
 * @file types.ts
 * @description Shared frontend domain types.
 * Defines the TypeScript models used by the frontend to represent
 * categories, products, tables, and orders retrieved from the API.
 * @module api/types
 */


/**
 * Product category.
 *
 * @typedef {Object} Category
 * @property {string} _id - Unique identifier.
 * @property {string} name - Display name.
 * @property {number} sortOrder - Ordering index.
 */
export type Category = {
  _id: string;
  name: string;
  sortOrder: number;
};

/**
 * Menu product.
 *
 * @typedef {Object} Product
 * @property {string} _id - Unique identifier.
 * @property {string} name - Product name.
 * @property {string} description - Product description.
 * @property {number} priceCents - Price in cents.
 * @property {string} categoryId - Category reference ID.
 * @property {boolean} isAvailable - Availability status.
 * @property {string} [imageUrl] - Optional product image URL.
 */
export type Product = {
  _id: string;
  name: string;
  description: string;
  priceCents: number;
  categoryId: string;
  isAvailable: boolean;
  imageUrl?: string;
  isPinned?: boolean;
};

/**
 * Restaurant table.
 *
 * @typedef {Object} Table
 * @property {string} _id - Unique identifier.
 * @property {string} name - Table display name.
 * @property {number} capacity - Number of seats.
 * @property {boolean} isActive - Availability status.
 * @property {number} sortOrder - Ordering index.
 */
export type Table = {
  _id: string;
  name: string;
  capacity: number;
  isActive: boolean;
  sortOrder: number;
};

/**
 * Possible order statuses.
 *
 * @typedef {'NEW'|'PREPARING'|'READY'|'SERVED'|'CANCELLED'} OrderStatus
 */
export type OrderStatus = 'NEW' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

/**
 * Order item snapshot.
 *
 * @typedef {Object} OrderItem
 * @property {string} productId - Product ID.
 * @property {string} name - Product name at time of order.
 * @property {number} unitPriceCents - Unit price in cents.
 * @property {number} qty - Ordered quantity.
 */
export type Order = {
  _id: string;
  tableId: string;
  tableName: string;
  status: OrderStatus;
  totalCents: number;
  items: Array<{ productId: string; name: string; unitPriceCents: number; qty: number }>;
  note: string;
  createdAt: string;
};

/**
 * Possible reservation statuses.
 */
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

/**
 * Reservation.
 */
export type Reservation = {
  _id: string;
  tableId: string;
  table?: Table;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  date: string;
  timeSlot: string;
  partySize: number;
  status: ReservationStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
};

/**
 * Time slots configuration from API
 */
export type TimeSlotsConfig = {
  timeSlots: string[];
  lunchSlots: string[];
  dinnerSlots: string[];
};

/**
 * Create reservation payload
 */
export type CreateReservationPayload = {
  tableId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  date: string;
  timeSlot: string;
  partySize: number;
  note?: string;
};
