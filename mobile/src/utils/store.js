/**
 * @file store.js
 * @description Global state management for the Aura mobile application.
 * Provides a React Context-based store to manage selected table, shopping cart,
 * order tracking, and reservation tracking.
 * Persists data to AsyncStorage for a tangible prototype experience.
 * @module utils/store
 */
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  LAST_ORDER_ID: '@aura_last_order_id',
  ORDER_HISTORY: '@aura_order_history',
  LAST_RESERVATION_ID: '@aura_last_reservation_id',
  RESERVATION_HISTORY: '@aura_reservation_history'
};

/**
 * Provides global store for table selection, cart management, order and reservation tracking.
 * @param {{ children: React.ReactNode }} props
 */
export function StoreProvider({ children }) {
  const [selectedTable, setSelectedTable] = useState(null);
  const [cart, setCart] = useState([]);
  const [lastOrderId, setLastOrderIdState] = useState(null);
  const [orderHistory, setOrderHistoryState] = useState([]);
  const [lastReservationId, setLastReservationIdState] = useState(null);
  const [reservationHistory, setReservationHistoryState] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load persisted data on mount
  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        const [storedOrderId, storedOrderHistory, storedResaId, storedResaHistory] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.LAST_ORDER_ID),
          AsyncStorage.getItem(STORAGE_KEYS.ORDER_HISTORY),
          AsyncStorage.getItem(STORAGE_KEYS.LAST_RESERVATION_ID),
          AsyncStorage.getItem(STORAGE_KEYS.RESERVATION_HISTORY)
        ]);
        
        if (storedOrderId) setLastOrderIdState(storedOrderId);
        if (storedOrderHistory) setOrderHistoryState(JSON.parse(storedOrderHistory));
        if (storedResaId) setLastReservationIdState(storedResaId);
        if (storedResaHistory) setReservationHistoryState(JSON.parse(storedResaHistory));
      } catch (e) {
        console.warn('Failed to load persisted store data:', e);
      } finally {
        setIsHydrated(true);
      }
    };
    loadPersistedData();
  }, []);

  // Helper to set table from the picker
  const setTable = (table) => setSelectedTable(table);

  // For backward compatibility
  const tableId = selectedTable?._id || '';
  const tableName = selectedTable?.name || '';

  // ═══════════════════════════════════════════════════════════════
  //  CART MANAGEMENT
  // ═══════════════════════════════════════════════════════════════

  const addToCart = (product) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.product._id === product._id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((x) => x.product._id !== productId));
  };

  const setQty = (productId, qty) => {
    setCart((prev) =>
      prev.map((x) => (x.product._id === productId ? { ...x, qty: Math.max(1, qty) } : x))
    );
  };

  const decrement = (productId) => {
    setCart((prev) =>
      prev
        .map((x) => (x.product._id === productId ? { ...x, qty: Math.max(1, x.qty - 1) } : x))
        .filter((x) => x.qty >= 1)
    );
  };

  const increment = (productId) => {
    setCart((prev) =>
      prev.map((x) => (x.product._id === productId ? { ...x, qty: x.qty + 1 } : x))
    );
  };

  const totalCents = cart.reduce((sum, x) => sum + (x.product.priceCents || 0) * x.qty, 0);
  const itemsCount = cart.reduce((sum, x) => sum + x.qty, 0);

  const clearCart = () => setCart([]);

  // ═══════════════════════════════════════════════════════════════
  //  ORDER TRACKING
  // ═══════════════════════════════════════════════════════════════

  const setLastOrderId = async (orderId) => {
    setLastOrderIdState(orderId);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_ORDER_ID, orderId);
    } catch (e) {
      console.warn('Failed to persist last order ID:', e);
    }
  };

  const addOrderToHistory = async (orderSummary) => {
    const newHistory = [orderSummary, ...orderHistory.filter(o => o._id !== orderSummary._id)].slice(0, 20);
    setOrderHistoryState(newHistory);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ORDER_HISTORY, JSON.stringify(newHistory));
    } catch (e) {
      console.warn('Failed to persist order history:', e);
    }
  };

  const clearOrderHistory = async () => {
    setOrderHistoryState([]);
    setLastOrderIdState(null);
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.ORDER_HISTORY, STORAGE_KEYS.LAST_ORDER_ID]);
    } catch (e) {
      console.warn('Failed to clear order history:', e);
    }
  };

  // ═══════════════════════════════════════════════════════════════
  //  RESERVATION TRACKING
  // ═══════════════════════════════════════════════════════════════

  const setLastReservationId = async (reservationId) => {
    setLastReservationIdState(reservationId);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESERVATION_ID, reservationId);
    } catch (e) {
      console.warn('Failed to persist last reservation ID:', e);
    }
  };

  const addReservationToHistory = async (reservationSummary) => {
    const newHistory = [reservationSummary, ...reservationHistory.filter(r => r._id !== reservationSummary._id)].slice(0, 20);
    setReservationHistoryState(newHistory);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.RESERVATION_HISTORY, JSON.stringify(newHistory));
    } catch (e) {
      console.warn('Failed to persist reservation history:', e);
    }
  };

  const clearReservationHistory = async () => {
    setReservationHistoryState([]);
    setLastReservationIdState(null);
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.RESERVATION_HISTORY, STORAGE_KEYS.LAST_RESERVATION_ID]);
    } catch (e) {
      console.warn('Failed to clear reservation history:', e);
    }
  };

  const value = useMemo(
    () => ({
      // Table system
      selectedTable,
      setTable,
      tableId,
      tableName,
      // Cart
      cart,
      addToCart,
      removeFromCart,
      setQty,
      decrement,
      increment,
      clearCart,
      totalCents,
      itemsCount,
      // Order tracking
      lastOrderId,
      setLastOrderId,
      orderHistory,
      addOrderToHistory,
      clearOrderHistory,
      // Reservation tracking
      lastReservationId,
      setLastReservationId,
      reservationHistory,
      addReservationToHistory,
      clearReservationHistory,
      // Hydration state
      isHydrated
    }),
    [selectedTable, tableId, tableName, cart, totalCents, itemsCount, lastOrderId, orderHistory, lastReservationId, reservationHistory, isHydrated]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/**
 * Hook to access the store context.
 */
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
