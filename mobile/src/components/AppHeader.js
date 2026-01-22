/**
 * @file AppHeader.jsx
 * @description Reusable header component for the Smart Café application.
 * Displays a title, optional subtitle, navigation controls and contextual information
 * such as the table number. The component follows the visual identity defined by the theme.
 * @module components/AppHeader
 */
import { View } from 'react-native';
import { Appbar, Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * Application header component for Smart Café.
 *
 * This component provides a consistent header across the application,
 * including navigation controls, contextual information and optional
 * custom actions on the right side.
 *
 * @function AppHeader
 * @param {Object} props - Component props.
 * @param {string} props.title - Main title displayed in the header.
 * @param {string} [props.subtitle] - Optional subtitle displayed below the title.
 * @param {Function} [props.onBack] - Callback triggered when the back button is pressed.
 * @param {React.ReactNode} [props.right] - Optional custom component displayed on the right side.
 * @param {string|number} [props.tableNumber] - Table number associated with the current order.
 * @param {boolean} [props.elevated=false] - Whether the header should display an elevation (shadow).
 *
 * @returns {JSX.Element} Header component.
 *
 * @example
 * <AppHeader
 *   title="Commande en cours"
 *   subtitle="Smart Café"
 *   tableNumber={12}
 *   onBack={() => navigation.goBack()}
 * />
 */
export default function AppHeader({
  title,
  subtitle,
  onBack,
  right,
  tableNumber,
  elevated = false
}) {
  const theme = useTheme();
  return (
    <Appbar.Header
      elevated={elevated}
      mode="small"
      style={{ backgroundColor: theme.colors.surface, height: 56 }}
      statusBarHeight={0}
    >
      {onBack ? <Appbar.BackAction onPress={onBack} color={theme.colors.primary} /> : null}

      <Appbar.Content
        title={title}
        subtitle={subtitle}
        titleStyle={{ fontWeight: '700', color: theme.colors.onSurface }}
        subtitleStyle={{ color: theme.colors.onSurfaceVariant }}
      />

      {tableNumber ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.colors.primaryContainer,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 20,
            marginRight: 8,
            gap: 4
          }}
        >
          <MaterialCommunityIcons
            name="table-chair"
            size={16}
            color={theme.colors.primary}
          />
          <Text
            style={{
              color: theme.colors.primary,
              fontWeight: '600',
              fontSize: 13
            }}
          >
            {tableNumber}
          </Text>
        </View>
      ) : null}

      {right ? right : null}
    </Appbar.Header>
  );
}
