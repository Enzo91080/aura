/**
 * @file Screen.js
 * @description Screen component to wrap content with consistent safe area and background styling.
 * Ensures that the content respects device safe areas and applies theme-based background colors.
 * @module components/Screen
 */
import { SafeAreaView, View } from 'react-native';
import { useTheme } from 'react-native-paper';

/**
 * Screen component to wrap content with consistent safe area and background styling.
 *
 * This component ensures that the content respects the device's safe area
 * (notch, status bar, etc.) and applies the current theme's background color.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {React.ReactNode} props.children - The content to render inside the screen.
 * @param {import('react-native').StyleProp<import('react-native').ViewStyle>} [props.style] - Optional additional styles to apply to the inner container.
 * @returns {JSX.Element} A screen wrapper element with consistent background and safe area handling.
 *
 * @example
 * // Usage example
 * <Screen style={{ padding: 16 }}>
 *   <Text>Hello World!</Text>
 * </Screen>
 */
export default function Screen({ children, style }) {
  const theme = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={[{ flex: 1 }, style]}>{children}</View>
    </SafeAreaView>
  );
}
