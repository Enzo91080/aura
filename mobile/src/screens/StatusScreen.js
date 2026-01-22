/**
 * @file StatusScreen.js
 * @description Premium tracking screen for Aura mobile application.
 * Combines order and reservation tracking with tab navigation.
 */
import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  View
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

import { getOrder } from '../api/client';
import { formatPrice } from '../components';
import { useStore } from '../utils/store';

// ═══════════════════════════════════════════════════════════════
//  STATUS CONFIGURATION
// ═══════════════════════════════════════════════════════════════

const ORDER_STATUS_CONFIG = {
  NEW: { label: 'Reçue', icon: 'check-circle', description: 'Votre commande a été reçue' },
  PREPARING: { label: 'En préparation', icon: 'chef-hat', description: 'Notre équipe prépare votre commande' },
  READY: { label: 'Prête', icon: 'bell-ring', description: 'Votre commande est prête !' },
  SERVED: { label: 'Servie', icon: 'check-decagram', description: 'Bon appétit !' },
  CANCELLED: { label: 'Annulée', icon: 'close-circle', description: 'Cette commande a été annulée' }
};

const RESERVATION_STATUS_CONFIG = {
  PENDING: { label: 'En attente', color: 'warning' },
  CONFIRMED: { label: 'Confirmée', color: 'success' },
  CANCELLED: { label: 'Annulée', color: 'error' },
  COMPLETED: { label: 'Terminée', color: 'default' },
  NO_SHOW: { label: 'Non présenté', color: 'error' }
};

const STATUS_ORDER = ['NEW', 'PREPARING', 'READY', 'SERVED'];

// ═══════════════════════════════════════════════════════════════
//  HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function calcTotal(order) {
  if (!order?.items) return 0;
  return order.items.reduce((sum, it) => {
    const unit = it.unitPriceCents ?? it.priceCents ?? it.product?.priceCents ?? 0;
    return sum + unit * (it.qty || 0);
  }, 0);
}

function formatTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ═══════════════════════════════════════════════════════════════
//  TAB COMPONENT
// ═══════════════════════════════════════════════════════════════

function TabButton({ label, icon, isActive, count, onPress, theme }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: isActive ? theme.colors.onSurface : 'transparent'
      }}
    >
      <MaterialCommunityIcons
        name={icon}
        size={20}
        color={isActive ? theme.colors.onSurface : theme.colors.onSurfaceVariant}
      />
      <Text
        style={{
          fontSize: 14,
          fontWeight: isActive ? '600' : '400',
          color: isActive ? theme.colors.onSurface : theme.colors.onSurfaceVariant
        }}
      >
        {label}
      </Text>
      {count > 0 && (
        <View
          style={{
            backgroundColor: isActive ? theme.colors.primary : theme.colors.outlineVariant,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 10
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: '600',
              color: isActive ? theme.colors.onPrimary : theme.colors.onSurfaceVariant
            }}
          >
            {count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ORDER CARD COMPONENT
// ═══════════════════════════════════════════════════════════════

function OrderCard({ order, isSelected, onSelect, theme }) {
  const config = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.NEW;
  const isActive = ['NEW', 'PREPARING', 'READY'].includes(order.status);

  return (
    <Pressable
      onPress={() => {
        onSelect(order._id);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
      style={({ pressed }) => ({
        backgroundColor: isSelected ? theme.colors.primaryContainer : theme.colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: isSelected ? theme.colors.primary : theme.colors.outlineVariant,
        opacity: pressed ? 0.9 : 1
      })}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <View>
          <Text style={{ fontSize: 16, fontWeight: '600', color: theme.colors.onSurface }}>
            {order.tableName}
          </Text>
          <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            {formatTime(order.createdAt)}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            backgroundColor: isActive ? theme.colors.primaryContainer : theme.colors.surfaceVariant,
            paddingVertical: 4,
            paddingHorizontal: 10,
            borderRadius: 12
          }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: isActive ? theme.colors.primary : theme.colors.outline
            }}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: '500',
              color: isActive ? theme.colors.primary : theme.colors.onSurfaceVariant
            }}
          >
            {config.label}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>
          {order.itemsCount} article{order.itemsCount > 1 ? 's' : ''}
        </Text>
        <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.primary }}>
          {formatPrice(order.totalCents)}
        </Text>
      </View>
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════════
//  RESERVATION CARD COMPONENT
// ═══════════════════════════════════════════════════════════════

function ReservationCard({ reservation, isSelected, onSelect, theme }) {
  const config = RESERVATION_STATUS_CONFIG[reservation.status] || RESERVATION_STATUS_CONFIG.PENDING;
  const statusColor = config.color === 'success' ? theme.colors.primary 
    : config.color === 'error' ? theme.colors.error 
    : theme.colors.onSurfaceVariant;

  return (
    <Pressable
      onPress={() => {
        onSelect(reservation._id);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
      style={({ pressed }) => ({
        backgroundColor: isSelected ? theme.colors.primaryContainer : theme.colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: isSelected ? theme.colors.primary : theme.colors.outlineVariant,
        opacity: pressed ? 0.9 : 1
      })}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <View>
          <Text style={{ fontSize: 16, fontWeight: '600', color: theme.colors.onSurface }}>
            {reservation.customerName}
          </Text>
          <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            {formatDate(reservation.date)} · {reservation.time}
          </Text>
        </View>
        <View
          style={{
            paddingVertical: 4,
            paddingHorizontal: 10,
            borderRadius: 12,
            backgroundColor: config.color === 'success' ? theme.colors.primaryContainer 
              : config.color === 'error' ? theme.colors.errorContainer 
              : theme.colors.surfaceVariant
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: '500', color: statusColor }}>
            {config.label}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>
          {reservation.partySize} personne{reservation.partySize > 1 ? 's' : ''}
        </Text>
        <Text style={{ fontSize: 13, color: theme.colors.primary }}>
          {reservation.tableName}
        </Text>
      </View>
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ORDER DETAIL COMPONENT
// ═══════════════════════════════════════════════════════════════

function OrderDetail({ order, theme }) {
  const config = ORDER_STATUS_CONFIG[order?.status] || ORDER_STATUS_CONFIG.NEW;
  const totalCents = calcTotal(order);

  if (!order) return null;

  return (
    <View>
      {/* Status Timeline */}
      <View style={{ marginBottom: 24 }}>
        {STATUS_ORDER.map((s, index) => {
          const stepConfig = ORDER_STATUS_CONFIG[s];
          const currentIndex = STATUS_ORDER.indexOf(order.status);
          const isCompleted = currentIndex >= index;
          const isCurrent = currentIndex === index;
          const isLast = index === STATUS_ORDER.length - 1;

          return (
            <View key={s} style={{ flexDirection: 'row' }}>
              <View style={{ alignItems: 'center', width: 44 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: isCompleted ? theme.colors.primary : theme.colors.surfaceVariant,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <MaterialCommunityIcons
                    name={isCompleted ? stepConfig.icon : 'circle-outline'}
                    size={isCompleted ? 20 : 14}
                    color={isCompleted ? theme.colors.onPrimary : theme.colors.outline}
                  />
                </View>
                {!isLast && (
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      minHeight: 32,
                      backgroundColor: currentIndex > index ? theme.colors.primary : theme.colors.outlineVariant,
                      borderRadius: 1
                    }}
                  />
                )}
              </View>
              <View style={{ flex: 1, paddingLeft: 10, paddingBottom: isLast ? 0 : 20 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: isCurrent ? '600' : '400',
                    color: isCompleted ? theme.colors.onSurface : theme.colors.onSurfaceVariant
                  }}
                >
                  {stepConfig.label}
                </Text>
                {isCurrent && (
                  <Text style={{ fontSize: 12, color: theme.colors.primary, marginTop: 2 }}>
                    {stepConfig.description}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      {/* Order items */}
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: '600',
            letterSpacing: 1,
            textTransform: 'uppercase',
            color: theme.colors.primary,
            marginBottom: 12
          }}
        >
          Récapitulatif
        </Text>

        {(order.items || []).map((item, idx) => {
          const name = item.name || item.product?.name || 'Article';
          const unitPrice = item.unitPriceCents ?? item.priceCents ?? item.product?.priceCents ?? 0;
          return (
            <View
              key={idx}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.outlineVariant
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: theme.colors.surfaceVariant,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.onSurface }}>
                    {item.qty}
                  </Text>
                </View>
                <Text style={{ flex: 1, fontSize: 14, color: theme.colors.onSurface }} numberOfLines={1}>
                  {name}
                </Text>
              </View>
              <Text style={{ fontSize: 13, color: theme.colors.onSurfaceVariant }}>
                {formatPrice(unitPrice * item.qty)}
              </Text>
            </View>
          );
        })}

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 12,
            paddingTop: 12
          }}
        >
          <Text style={{ fontSize: 14, color: theme.colors.onSurfaceVariant }}>Total</Text>
          <Text style={{ fontSize: 24, fontWeight: '300', color: theme.colors.onSurface }}>
            {formatPrice(totalCents)}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  RESERVATION DETAIL COMPONENT
// ═══════════════════════════════════════════════════════════════

function ReservationDetail({ reservation, theme }) {
  if (!reservation) return null;

  const config = RESERVATION_STATUS_CONFIG[reservation.status] || RESERVATION_STATUS_CONFIG.PENDING;
  const statusColor = config.color === 'success' ? theme.colors.primary 
    : config.color === 'error' ? theme.colors.error 
    : theme.colors.onSurfaceVariant;

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: theme.colors.outlineVariant
      }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <View>
          <Text
            style={{
              fontSize: 10,
              fontWeight: '600',
              letterSpacing: 1,
              textTransform: 'uppercase',
              color: theme.colors.primary,
              marginBottom: 4
            }}
          >
            Réservation
          </Text>
          <Text style={{ fontSize: 22, fontWeight: '300', color: theme.colors.onSurface }}>
            {reservation.customerName}
          </Text>
        </View>
        <View
          style={{
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 14,
            backgroundColor: config.color === 'success' ? theme.colors.primaryContainer 
              : config.color === 'error' ? theme.colors.errorContainer 
              : theme.colors.surfaceVariant
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: '500', color: statusColor }}>
            {config.label}
          </Text>
        </View>
      </View>

      {/* Details grid */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
        <View style={{ width: '50%', marginBottom: 16 }}>
          <Text style={{ fontSize: 11, color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
            Date
          </Text>
          <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.onSurface }}>
            {formatDate(reservation.date)}
          </Text>
        </View>
        <View style={{ width: '50%', marginBottom: 16 }}>
          <Text style={{ fontSize: 11, color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
            Heure
          </Text>
          <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.onSurface }}>
            {reservation.time}
          </Text>
        </View>
        <View style={{ width: '50%' }}>
          <Text style={{ fontSize: 11, color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
            Personnes
          </Text>
          <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.onSurface }}>
            {reservation.partySize}
          </Text>
        </View>
        <View style={{ width: '50%' }}>
          <Text style={{ fontSize: 11, color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
            Table
          </Text>
          <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.onSurface }}>
            {reservation.tableName}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  EMPTY STATE COMPONENT
// ═══════════════════════════════════════════════════════════════

function EmptyState({ type, onNavigate, theme }) {
  const isOrders = type === 'orders';

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: theme.colors.surfaceVariant,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 20
        }}
      >
        <MaterialCommunityIcons
          name={isOrders ? 'package-variant' : 'calendar-blank'}
          size={36}
          color={theme.colors.onSurfaceVariant}
        />
      </View>
      <Text style={{ fontSize: 18, fontWeight: '300', color: theme.colors.onSurface, textAlign: 'center', marginBottom: 8 }}>
        {isOrders ? 'Aucune commande' : 'Aucune réservation'}
      </Text>
      <Text style={{ fontSize: 14, color: theme.colors.onSurfaceVariant, textAlign: 'center', marginBottom: 24 }}>
        {isOrders 
          ? 'Passez une commande pour la suivre ici' 
          : 'Effectuez une réservation pour la retrouver ici'}
      </Text>
      <Pressable
        onPress={onNavigate}
        style={({ pressed }) => ({
          backgroundColor: theme.colors.primary,
          paddingVertical: 14,
          paddingHorizontal: 24,
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          opacity: pressed ? 0.9 : 1
        })}
      >
        <MaterialCommunityIcons
          name={isOrders ? 'silverware-fork-knife' : 'calendar-plus'}
          size={18}
          color={theme.colors.onPrimary}
        />
        <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.onPrimary }}>
          {isOrders ? 'Commander' : 'Réserver'}
        </Text>
      </Pressable>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function StatusScreen({ route, navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { 
    lastOrderId, 
    orderHistory, 
    lastReservationId, 
    reservationHistory, 
    isHydrated 
  } = useStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Tab state - check route params for initial tab
  const initialTab = route?.params?.tab === 'reservations' ? 'reservations' : 'orders';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Selection state
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedReservationId, setSelectedReservationId] = useState(null);

  // Order fetch state
  const [order, setOrder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Initialize selections
  useEffect(() => {
    if (isHydrated) {
      if (!selectedOrderId) {
        setSelectedOrderId(route?.params?.orderId || lastOrderId || orderHistory[0]?._id);
      }
      if (!selectedReservationId) {
        setSelectedReservationId(route?.params?.reservationId || lastReservationId || reservationHistory[0]?._id);
      }
    }
  }, [isHydrated, route?.params]);

  // Update tab and selections from route params when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (route?.params?.tab) {
        setActiveTab(route.params.tab);
      }
      if (route?.params?.orderId) {
        setSelectedOrderId(route.params.orderId);
      }
      if (route?.params?.reservationId) {
        setSelectedReservationId(route.params.reservationId);
      }
    }, [route?.params?.tab, route?.params?.orderId, route?.params?.reservationId])
  );

  // Fetch selected order
  useEffect(() => {
    if (!selectedOrderId || activeTab !== 'orders') return;

    let alive = true;
    let timer = null;

    const tick = async () => {
      try {
        const o = await getOrder(selectedOrderId);
        if (alive) setOrder(o);
      } catch (e) {
        console.warn('Failed to fetch order:', e);
      }
    };

    tick();
    timer = setInterval(tick, 3000);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true
    }).start();

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
  }, [selectedOrderId, activeTab, fadeAnim]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (activeTab === 'orders' && selectedOrderId) {
      try {
        const o = await getOrder(selectedOrderId);
        setOrder(o);
      } catch (e) {
        console.warn('Refresh failed:', e);
      }
    }
    setRefreshing(false);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const navigateToOrder = () => navigation.navigate('OrderTab');
  const navigateToReservation = () => navigation.navigate('ReservationTab');

  const selectedReservation = reservationHistory.find(r => r._id === selectedReservationId);
  const isEmpty = activeTab === 'orders' ? orderHistory.length === 0 : reservationHistory.length === 0;

  if (!isHydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <LinearGradient
        colors={[theme.colors.primaryContainer, theme.colors.background]}
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 0
        }}
      >
        <Text
          style={{
            fontSize: 26,
            fontWeight: '300',
            color: theme.colors.onSurface,
            marginBottom: 16
          }}
        >
          Suivi
        </Text>

        {/* Tabs */}
        <View
          style={{
            flexDirection: 'row',
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.outlineVariant
          }}
        >
          <TabButton
            label="Commandes"
            icon="shopping-outline"
            isActive={activeTab === 'orders'}
            count={orderHistory.length}
            onPress={() => handleTabChange('orders')}
            theme={theme}
          />
          <TabButton
            label="Réservations"
            icon="calendar-outline"
            isActive={activeTab === 'reservations'}
            count={reservationHistory.length}
            onPress={() => handleTabChange('reservations')}
            theme={theme}
          />
        </View>
      </LinearGradient>

      {/* Content */}
      {isEmpty ? (
        <EmptyState
          type={activeTab}
          onNavigate={activeTab === 'orders' ? navigateToOrder : navigateToReservation}
          theme={theme}
        />
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            {/* List */}
            {activeTab === 'orders' ? (
              <>
                {orderHistory.map((o) => (
                  <OrderCard
                    key={o._id}
                    order={o}
                    isSelected={selectedOrderId === o._id}
                    onSelect={setSelectedOrderId}
                    theme={theme}
                  />
                ))}

                {/* Detail */}
                {order && selectedOrderId && (
                  <View style={{ marginTop: 8 }}>
                    <OrderDetail order={order} theme={theme} />
                  </View>
                )}
              </>
            ) : (
              <>
                {reservationHistory.map((r) => (
                  <ReservationCard
                    key={r._id}
                    reservation={r}
                    isSelected={selectedReservationId === r._id}
                    onSelect={setSelectedReservationId}
                    theme={theme}
                  />
                ))}

                {/* Detail */}
                {selectedReservation && (
                  <View style={{ marginTop: 8 }}>
                    <ReservationDetail reservation={selectedReservation} theme={theme} />
                  </View>
                )}
              </>
            )}

            {/* CTA */}
            <Pressable
              onPress={activeTab === 'orders' ? navigateToOrder : navigateToReservation}
              style={({ pressed }) => ({
                marginTop: 24,
                paddingVertical: 16,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 10,
                borderWidth: 1,
                borderColor: theme.colors.onSurface,
                opacity: pressed ? 0.7 : 1
              })}
            >
              <MaterialCommunityIcons
                name="plus"
                size={20}
                color={theme.colors.onSurface}
              />
              <Text style={{ fontSize: 15, fontWeight: '500', color: theme.colors.onSurface }}>
                {activeTab === 'orders' ? 'Nouvelle commande' : 'Nouvelle réservation'}
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      )}
    </View>
  );
}
