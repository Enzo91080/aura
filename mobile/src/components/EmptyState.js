/**
 * @file EmptyState.jsx
 * @description Reusable empty state component for the Smart Café application.
 * Displays a friendly message, optional icon and optional call-to-action
 * when no data is available to show.
 * @module components/EmptyState
 */
import { View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

/**
 * EmptyState component.
 *
 * This component is used to communicate an empty or unavailable state
 * to the user, such as when there are no orders, products or results.
 * It can optionally display an icon and a call-to-action button.
 *
 * @function EmptyState
 * @param {Object} props - Component props.
 * @param {string} props.title - Main title displayed to describe the empty state.
 * @param {string} [props.description] - Optional description providing additional context.
 * @param {string} [props.actionLabel] - Label of the action button.
 * @param {Function} [props.onAction] - Callback triggered when the action button is pressed.
 * @param {React.ReactNode} [props.icon] - Optional icon displayed above the title.
 *
 * @returns {JSX.Element} Empty state UI component.
 *
 * @example
 * <EmptyState
 *   title="Aucune commande en cours"
 *   description="Les nouvelles commandes apparaîtront ici."
 *   actionLabel="Créer une commande"
 *   onAction={handleCreateOrder}
 *   icon={<MaterialCommunityIcons name="coffee-off" size={24} />}
 * />
 */
export default function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {icon ? (
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: theme.colors.primaryContainer,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12
          }}
        >
          {icon}
        </View>
      ) : null}

      <Text variant="titleMedium" style={{ fontWeight: '700', textAlign: 'center', color: theme.colors.onSurface }}>
        {title}
      </Text>
      {description ? (
        <Text
          variant="bodyMedium"
          style={{ marginTop: 8, textAlign: 'center', color: theme.colors.onSurfaceVariant }}
        >
          {description}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <Button
          mode="contained"
          style={{ marginTop: 16, borderRadius: 12 }}
          contentStyle={{ paddingVertical: 8 }}
          onPress={onAction}
        >
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}
