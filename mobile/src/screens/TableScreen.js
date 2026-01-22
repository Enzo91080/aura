/**
 * @file TableScreen.js
 * @description Table selection screen for the Smart Café mobile application.
 * Allows users to select their table before accessing the menu.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  RefreshControl,
  ScrollView,
  View,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { fetchTables } from '../api/client';
import { CoffeeLoader, Screen } from '../components';
import { useStore } from '../utils/store';
import { colors } from '../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');


/**
 * TableScreen allows users to select a table before starting their order.
 *
 * Features:
 * - Displays tables in a responsive grid, sorted by `sortOrder`.
 * - Shows loading, empty, and error states.
 * - Animates a coffee icon and screen when a table is selected.
 * - Supports pull-to-refresh to reload tables.
 * - Provides haptic feedback on selection and confirmation.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {import('@react-navigation/native').NavigationProp<any>} props.navigation - React Navigation navigation object.
 * @returns {JSX.Element} A screen displaying tables and selection controls.
 *
 * @example
 * <Stack.Screen name="Tables" component={TableScreen} />
 */
export default function TableScreen({ navigation }) {
  const theme = useTheme();
  const { setTable } = useStore();
  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [transitioning, setTransitioning] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const coffeeScale = useRef(new Animated.Value(0)).current;
  const coffeeOpacity = useRef(new Animated.Value(0)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslate = useRef(new Animated.Value(30)).current;

  const loadTables = async () => {
    try {
      const data = await fetchTables(true);
      setTables(data);
      setError('');
    } catch (e) {
      setError(e?.message || 'Impossible de charger les tables');
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadTables();
      setLoading(false);

      // Animation d'entrée
      Animated.parallel([
        Animated.timing(headerOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(contentTranslate, {
          toValue: 0,
          duration: 500,
          delay: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTables();
    setRefreshing(false);
  };

  const selectedTable = tables.find((t) => t._id === selectedTableId);

  const handleTableSelect = async (tableId) => {
    setSelectedTableId(tableId);
    setError('');
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch { }
  };

  const onContinue = async () => {
    if (!selectedTable) {
      setError('Veuillez sélectionner une table.');
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch { }
      return;
    }

    setError('');
    setTable(selectedTable);
    setTransitioning(true);

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch { }

    // Animation de transition élégante
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(coffeeOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(coffeeScale, {
          toValue: 1.1,
          duration: 500,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        Animated.timing(coffeeScale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setTimeout(() => {
        navigation.replace('Menu');
      }, 300);
    });
  };

  // Rendu d'une table individuelle (style card premium)
  const TableCard = ({ table, isSelected, onSelect }) => {
    const scaleValue = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(scaleValue, {
        toValue: 0.97,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scaleValue, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Pressable
        onPress={() => onSelect(table._id)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.tableCardWrapper}
      >
        <Animated.View
          style={[
            styles.tableCard,
            {
              transform: [{ scale: scaleValue }],
              backgroundColor: theme.colors.surface,
              borderColor: isSelected
                ? theme.colors.primary
                : theme.colors.outlineVariant,
              borderWidth: isSelected ? 2 : 1,
            },
          ]}
        >
          {/* Icône de table */}
          <View
            style={[
              styles.tableIconContainer,
              {
                backgroundColor: isSelected
                  ? theme.colors.primary
                  : theme.colors.primaryContainer,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="table-furniture"
              size={22}
              color={isSelected ? theme.colors.onPrimary : theme.colors.primary}
            />
          </View>

          {/* Infos de la table */}
          <View style={styles.tableInfo}>
            <Text
              style={[
                styles.tableName,
                {
                  color: isSelected
                    ? theme.colors.primary
                    : theme.colors.onSurface,
                },
              ]}
              numberOfLines={1}
            >
              {table.name}
            </Text>

            <Text
              style={[
                styles.tableCapacity,
                {
                  color: theme.colors.onSurfaceVariant,
                },
              ]}
            >
              {table.capacity} {table.capacity > 1 ? 'places' : 'place'}
            </Text>
          </View>

          {/* Indicateur de sélection */}
          {isSelected && (
            <View
              style={[
                styles.selectedIndicator,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <MaterialCommunityIcons
                name="check"
                size={14}
                color={theme.colors.onPrimary}
              />
            </View>
          )}
        </Animated.View>
      </Pressable>
    );
  };

  // Grille de tables
  const renderTablesGrid = () => {
    if (tables.length === 0) return null;

    const sortedTables = [...tables].sort((a, b) => a.sortOrder - b.sortOrder);

    return (
      <View style={styles.tablesGrid}>
        {sortedTables.map((table) => (
          <TableCard
            key={table._id}
            table={table}
            isSelected={selectedTableId === table._id}
            onSelect={handleTableSelect}
          />
        ))}
      </View>
    );
  };

  /** Écran de transition */
  if (transitioning) {
    return (
      <Screen>
        <StatusBar barStyle="dark-content" />
        <View style={styles.transitionContainer}>
          <Animated.View
            style={{
              transform: [{ scale: coffeeScale }],
              opacity: coffeeOpacity,
              alignItems: 'center',
            }}
          >
            <View style={[styles.transitionIcon, { backgroundColor: theme.colors.primaryContainer }]}>
              <MaterialCommunityIcons
                name="coffee-outline"
                size={48}
                color={theme.colors.primary}
              />
            </View>
            <Text style={[styles.transitionTitle, { color: theme.colors.onSurface }]}>
              {selectedTable?.name}
            </Text>
            <Text style={[styles.transitionSubtitle, { color: theme.colors.onSurfaceVariant }]}>
              Chargement du menu...
            </Text>
          </Animated.View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      <Animated.View
        style={[
          styles.container,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary}
            />
          }
        >
          {/* Header minimaliste */}
          <Animated.View
            style={[
              styles.header,
              {
                opacity: headerOpacity,
              },
            ]}
          >
            <View style={styles.logoContainer}>
              <View
                style={[
                  styles.logoCircle,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <MaterialCommunityIcons
                  name="coffee"
                  size={28}
                  color={theme.colors.primary}
                />
              </View>
            </View>

            <Text
              style={[
                styles.brandName,
                { color: theme.colors.onSurface },
              ]}
            >
              SmartCafé
            </Text>

            <Text
              style={[
                styles.tagline,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              L'expérience café réinventée
            </Text>
          </Animated.View>

          {/* Séparateur décoratif */}
          <View style={styles.dividerContainer}>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]} />
            <MaterialCommunityIcons
              name="silverware-fork-knife"
              size={16}
              color={theme.colors.outline}
              style={styles.dividerIcon}
            />
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]} />
          </View>

          {/* Section de sélection des tables */}
          <Animated.View
            style={[
              styles.tablesSection,
              {
                transform: [{ translateY: contentTranslate }],
                opacity: headerOpacity,
              },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.colors.onSurface },
              ]}
            >
              Choisissez votre table
            </Text>

            <Text
              style={[
                styles.sectionSubtitle,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Sélectionnez une table pour commencer votre commande
            </Text>

            {loading ? (
              <View style={styles.loaderContainer}>
                <CoffeeLoader message="Chargement..." />
              </View>
            ) : tables.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons
                  name="table-furniture"
                  size={48}
                  color={theme.colors.outline}
                />
                <Text
                  style={[
                    styles.emptyText,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  Aucune table disponible
                </Text>
                <Pressable
                  onPress={onRefresh}
                  style={[
                    styles.refreshButton,
                    { borderColor: theme.colors.primary },
                  ]}
                >
                  <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>
                    Actualiser
                  </Text>
                </Pressable>
              </View>
            ) : (
              renderTablesGrid()
            )}

            {/* Message d'erreur */}
            {error ? (
              <View
                style={[
                  styles.errorContainer,
                  { backgroundColor: theme.colors.errorContainer },
                ]}
              >
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={18}
                  color={theme.colors.onErrorContainer}
                />
                <Text
                  style={[
                    styles.errorText,
                    { color: theme.colors.onErrorContainer },
                  ]}
                >
                  {error}
                </Text>
              </View>
            ) : null}
          </Animated.View>

        </ScrollView>

        {/* Bouton d'action fixe en bas */}
        <View
          style={[
            styles.bottomAction,
            { backgroundColor: theme.colors.background },
          ]}
        >
          <Pressable
            onPress={onContinue}
            disabled={!selectedTable || loading}
            style={({ pressed }) => [
              styles.continueButton,
              {
                backgroundColor: selectedTable
                  ? theme.colors.primary
                  : theme.colors.surfaceVariant,
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            <Text
              style={[
                styles.continueButtonText,
                {
                  color: selectedTable
                    ? theme.colors.onPrimary
                    : theme.colors.onSurfaceVariant,
                },
              ]}
            >
              Accéder au menu
            </Text>
            <MaterialCommunityIcons
              name="arrow-right"
              size={20}
              color={
                selectedTable
                  ? theme.colors.onPrimary
                  : theme.colors.onSurfaceVariant
              }
            />
          </Pressable>

          {/* Bouton QR code disabled */}
          <View
            style={[
              styles.qrButton,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderColor: theme.colors.outline,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={18}
              color={theme.colors.onSurfaceVariant}
            />
            <Text style={[styles.qrButtonText, { color: theme.colors.onSurfaceVariant }]}>
              Scanner un QR code
            </Text>
            <View
              style={[
                styles.comingSoonBadge,
                { backgroundColor: theme.colors.outline },
              ]}
            >
              <Text style={[styles.comingSoonText, { color: theme.colors.surface }]}>
                Bientôt
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 180,
  },

  // Header
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 0.5,
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginBottom: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerIcon: {
    marginHorizontal: 16,
  },

  // Tables section
  tablesSection: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 28,
  },

  // Tables grid
  tablesGrid: {
    gap: 12,
  },
  tableCardWrapper: {
    width: '100%',
  },
  tableCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    position: 'relative',
  },
  tableIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  tableInfo: {
    flex: 1,
  },
  tableName: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 2,
  },
  tableCapacity: {
    fontSize: 13,
    fontWeight: '400',
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  // Loader
  loaderContainer: {
    paddingVertical: 40,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
  },
  refreshButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 8,
  },

  // Error
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },

  // Transition screen
  transitionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transitionIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  transitionTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  transitionSubtitle: {
    fontSize: 14,
  },

  // Bottom action
  bottomAction: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  qrButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  comingSoonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 4,
  },
  comingSoonText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
