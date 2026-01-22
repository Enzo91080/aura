/**
 * @file ToastProvider.js
 * @description Toast notification provider for the Smart Café application.
 * Implements a context-based system to display transient messages to users
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Portal, Snackbar, useTheme } from 'react-native-paper';

const ToastContext = createContext(null);

/**
 * ToastProvider wraps your app to provide a toast notification system.
 *
 * It uses React Context to allow any component within the provider tree
 * to show or hide toast messages using the `useToast` hook.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {React.ReactNode} props.children - Child components wrapped by the provider.
 * @returns {JSX.Element} Provider component that manages toast notifications.
 *
 * @example
 * // Wrap your app
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 */
export function ToastProvider({ children }) {
  const theme = useTheme();
  const [toast, setToast] = useState({ visible: false, message: '', action: null });

  const show = useCallback((message, options = {}) => {
    setToast({
      visible: true,
      message,
      action: options.action || null
    });
  }, []);

  const hide = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  const value = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Portal>
        <Snackbar
          visible={toast.visible}
          onDismiss={hide}
          duration={1800}
          action={toast.action || undefined}
          style={{
            marginBottom: 100,
            marginHorizontal: 16,
            borderRadius: 12,
            backgroundColor: theme.colors.inverseSurface
          }}
        >
          {toast.message}
        </Snackbar>
      </Portal>
    </ToastContext.Provider>
  );
}

/**
 * Hook to access the toast context.
 *
 * Allows showing or hiding toast notifications from any component within
 * a `ToastProvider`.
 *
 * @function
 * @returns {{ show: (message: string, options?: { action?: import('react-native-paper').SnackbarAction }) => void, hide: () => void }} - Functions to show or hide toasts.
 *
 * @throws Will throw an error if used outside of a `ToastProvider`.
 *
 * @example
 * const { show, hide } = useToast();
 * show('Hello world!');
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
