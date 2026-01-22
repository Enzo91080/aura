
/**
 * @file StatusTimeline.js
 * @description Status timeline component to visualize order progress in the Smart Café application.
 * Displays the various stages of an order with icons and highlights the current status.
 */
import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const STEPS = [
  { key: 'NEW', label: 'Reçue', icon: 'clipboard-check-outline' },
  { key: 'PREPARING', label: 'En préparation', icon: 'chef-hat' },
  { key: 'READY', label: 'Prête', icon: 'bell-ring-outline' },
  { key: 'SERVED', label: 'Servie', icon: 'check-circle-outline' }
];

/**
 * StatusTimeline displays the progress of an order or process through predefined steps.
 *
 * Each step shows an icon and a label. Completed steps are highlighted, and the current step
 * is marked with a secondary "En cours" label.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {'NEW' | 'PREPARING' | 'READY' | 'SERVED'} props.status - Current status key to determine the active step.
 * @returns {JSX.Element} Timeline component visualizing the status steps.
 *
 * @example
 * // Display a timeline with the current status as "PREPARING"
 * <StatusTimeline status="PREPARING" />
 */
export default function StatusTimeline({ status }) {
  const theme = useTheme();
  const activeIndex = Math.max(0, STEPS.findIndex((s) => s.key === status));

  return (
    <View style={{ padding: 16, borderRadius: 16, backgroundColor: theme.colors.surface, marginBottom: 12 }}>
      <Text variant="titleMedium" style={{ fontWeight: '700', color: theme.colors.onSurface }}>Avancement</Text>
      <View style={{ height: 16 }} />

      {STEPS.map((step, idx) => {
        const done = idx <= activeIndex;
        const isCurrent = idx === activeIndex;
        return (
          <View key={step.key} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            {/* Icon column */}
            <View style={{ width: 40, alignItems: 'center' }}>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: done ? theme.colors.primaryContainer : theme.colors.surfaceVariant,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <MaterialCommunityIcons
                  name={step.icon}
                  size={20}
                  color={done ? theme.colors.primary : theme.colors.outline}
                />
              </View>
              {idx < STEPS.length - 1 ? (
                <View
                  style={{
                    width: 3,
                    height: 24,
                    backgroundColor: idx < activeIndex ? theme.colors.primary : theme.colors.outlineVariant,
                    borderRadius: 2,
                    marginVertical: 4
                  }}
                />
              ) : null}
            </View>

            {/* Label column */}
            <View style={{ flex: 1, paddingLeft: 12, paddingTop: 6, paddingBottom: idx < STEPS.length - 1 ? 20 : 0 }}>
              <Text style={{ fontWeight: done ? '700' : '500', fontSize: 15, color: done ? theme.colors.onSurface : theme.colors.onSurfaceVariant }}>
                {step.label}
              </Text>
              {isCurrent ? (
                <Text style={{ marginTop: 2, color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>En cours</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
