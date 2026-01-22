/**
 * @file QuantityStepper.jsx
 * @description Quantity stepper component for the Smart Café application.
 * Allows users to increment or decrement a numeric value within defined bounds,
 * typically used to adjust product quantities in an order.
 * @module components/QuantityStepper
 */
import { View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';


/**
 * QuantityStepper component.
 *
 * Displays a numeric value with plus and minus buttons to
 * increment or decrement the value. The decrement action
 * is disabled when the minimum value is reached.
 *
 * @function QuantityStepper
 * @param {Object} props - Component props.
 * @param {number} props.value - Current quantity value.
 * @param {Function} props.onDecrement - Callback triggered when the value is decremented.
 * @param {Function} props.onIncrement - Callback triggered when the value is incremented.
 * @param {number} [props.min=1] - Minimum allowed value.
 *
 * @returns {JSX.Element} Quantity stepper component.
 *
 * @example
 * <QuantityStepper
 *   value={2}
 *   min={1}
 *   onDecrement={() => setQty(q => q - 1)}
 *   onIncrement={() => setQty(q => q + 1)}
 * />
 */
export default function QuantityStepper({ value, onDecrement, onIncrement, min = 1 }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <IconButton
        icon="minus"
        size={20}
        onPress={onDecrement}
        disabled={value <= min}
        mode="outlined"
      />
      <Text style={{ minWidth: 24, textAlign: 'center', fontWeight: '700', color: theme.colors.onSurface }}>
        {value}
      </Text>
      <IconButton
        icon="plus"
        size={20}
        onPress={onIncrement}
        mode="outlined"
      />
    </View>
  );
}
