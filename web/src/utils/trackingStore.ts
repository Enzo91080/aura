/**
 * @file trackingStore.ts
 * @description Local storage utility for tracking orders and reservations.
 * Persists data to localStorage for a tangible prototype experience.
 */

const STORAGE_KEYS = {
  LAST_ORDER_ID: 'aura_last_order_id',
  ORDER_HISTORY: 'aura_order_history',
  LAST_RESERVATION_ID: 'aura_last_reservation_id',
  RESERVATION_HISTORY: 'aura_reservation_history'
};

export interface OrderSummary {
  _id: string;
  tableName: string;
  totalCents: number;
  itemsCount: number;
  status: string;
  createdAt: string;
}

export interface ReservationSummary {
  _id: string;
  date: string;
  time: string;
  partySize: number;
  tableName: string;
  customerName: string;
  status: string;
  createdAt: string;
}

// ═══════════════════════════════════════════════════════════════
//  ORDER TRACKING
// ═══════════════════════════════════════════════════════════════

export function getLastOrderId(): string | null {
  return localStorage.getItem(STORAGE_KEYS.LAST_ORDER_ID);
}

export function setLastOrderId(orderId: string): void {
  localStorage.setItem(STORAGE_KEYS.LAST_ORDER_ID, orderId);
}

export function getOrderHistory(): OrderSummary[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ORDER_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addOrderToHistory(order: OrderSummary): void {
  const history = getOrderHistory();
  const newHistory = [order, ...history.filter(o => o._id !== order._id)].slice(0, 20);
  localStorage.setItem(STORAGE_KEYS.ORDER_HISTORY, JSON.stringify(newHistory));
  setLastOrderId(order._id);
}

export function clearOrderHistory(): void {
  localStorage.removeItem(STORAGE_KEYS.ORDER_HISTORY);
  localStorage.removeItem(STORAGE_KEYS.LAST_ORDER_ID);
}

// ═══════════════════════════════════════════════════════════════
//  RESERVATION TRACKING
// ═══════════════════════════════════════════════════════════════

export function getLastReservationId(): string | null {
  return localStorage.getItem(STORAGE_KEYS.LAST_RESERVATION_ID);
}

export function setLastReservationId(reservationId: string): void {
  localStorage.setItem(STORAGE_KEYS.LAST_RESERVATION_ID, reservationId);
}

export function getReservationHistory(): ReservationSummary[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.RESERVATION_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addReservationToHistory(reservation: ReservationSummary): void {
  const history = getReservationHistory();
  const newHistory = [reservation, ...history.filter(r => r._id !== reservation._id)].slice(0, 20);
  localStorage.setItem(STORAGE_KEYS.RESERVATION_HISTORY, JSON.stringify(newHistory));
  setLastReservationId(reservation._id);
}

export function clearReservationHistory(): void {
  localStorage.removeItem(STORAGE_KEYS.RESERVATION_HISTORY);
  localStorage.removeItem(STORAGE_KEYS.LAST_RESERVATION_ID);
}

// ═══════════════════════════════════════════════════════════════
//  COMBINED UTILITIES
// ═══════════════════════════════════════════════════════════════

export function clearAllTrackingData(): void {
  clearOrderHistory();
  clearReservationHistory();
}
