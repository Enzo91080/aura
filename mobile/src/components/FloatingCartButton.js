/**
 * @file FloatingCartButton.jsx
 * @description Floating action button displaying cart information for the Smart Café application.
 * Shows the number of items in the cart and the total price, and provides quick access
 * to the cart details.
 * @module components/FloatingCartButton
 */
import { FAB, useTheme } from 'react-native-paper';

/**
 * FloatingCartButton component.
 *
 * This component displays a floating button fixed to the bottom-right of the screen,
 * showing the current cart state (item count and total price).
 * It allows users to quickly access their cart or current order.
 *
 * @function FloatingCartButton
 * @param {Object} props - Component props.
 * @param {number} props.count - Number of items currently in the cart.
 * @param {string} props.totalLabel - Formatted total price label (e.g. "18,50 €").
 * @param {Function} props.onPress - Callback triggered when the button is pressed.
 *
 * @returns {JSX.Element} Floating cart action button.
 *
 * @example
 * <FloatingCartButton
 *   count={3}
 *   totalLabel="18,50 €"
 *   onPress={openCart}
 * />
 */
export default function FloatingCartButton({ count, totalLabel, onPress }) {
  const theme = useTheme();
  return (
    <FAB
      icon="cart"
      style={{
        position: 'absolute',
        right: 16,
        bottom: 16,
        borderRadius: 14,
        elevation: 4,
      }}
      mode="flat"
      label={`${count} · ${totalLabel}`}
      onPress={onPress}
      color={theme.colors.onPrimary}
      theme={{ colors: { primaryContainer: theme.colors.primary } }}
    />
  );
}
