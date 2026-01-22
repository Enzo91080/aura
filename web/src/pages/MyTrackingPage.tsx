/**
 * @file MyTrackingPage.tsx
 * @description
 * Premium tracking page for Aura - combines order and reservation tracking.
 * 
 * Features:
 * - Tab navigation between Orders and Reservations
 * - Real-time order status tracking
 * - Reservation status display
 * - Local storage persistence for history
 */

import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Empty,
  Grid,
  Spin,
  Typography
} from 'antd';
import {
  ShoppingOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  FireOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ArrowRightOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { getOrder } from '../api/endpoints';
import type { Order, Reservation } from '../api/types';
import { useTheme } from '../contexts/ThemeContext';
import PublicNavbar from '../components/PublicNavbar';
import {
  getOrderHistory,
  getReservationHistory,
  getLastOrderId,
  getLastReservationId,
  type OrderSummary,
  type ReservationSummary
} from '../utils/trackingStore';

const { useBreakpoint } = Grid;

// ═══════════════════════════════════════════════════════════════
//  STATUS CONFIGURATION
// ═══════════════════════════════════════════════════════════════

const ORDER_STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  NEW: { label: 'Reçue', icon: <ClockCircleOutlined />, color: 'primary' },
  PREPARING: { label: 'En préparation', icon: <FireOutlined />, color: 'primary' },
  READY: { label: 'Prête', icon: <CheckCircleOutlined />, color: 'success' },
  SERVED: { label: 'Servie', icon: <CheckCircleOutlined />, color: 'success' },
  CANCELLED: { label: 'Annulée', icon: <CloseCircleOutlined />, color: 'error' }
};

const RESERVATION_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'En attente', color: 'warning' },
  CONFIRMED: { label: 'Confirmée', color: 'success' },
  CANCELLED: { label: 'Annulée', color: 'error' },
  COMPLETED: { label: 'Terminée', color: 'default' },
  NO_SHOW: { label: 'Non présenté', color: 'error' }
};

function formatTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function centsToEur(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',');
}

// ═══════════════════════════════════════════════════════════════
//  ORDER CARD COMPONENT
// ═══════════════════════════════════════════════════════════════

function OrderCard({ 
  order, 
  isSelected, 
  onSelect, 
  colors, 
  isDark 
}: { 
  order: OrderSummary; 
  isSelected: boolean; 
  onSelect: () => void;
  colors: any;
  isDark: boolean;
}) {
  const config = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.NEW;
  const isActive = ['NEW', 'PREPARING', 'READY'].includes(order.status);

  return (
    <div
      onClick={onSelect}
      style={{
        padding: 20,
        background: isSelected 
          ? (isDark ? colors.backgroundWarm : colors.background) 
          : (isDark ? colors.backgroundWarm : colors.white),
        border: isSelected ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
        borderRadius: 16,
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <Typography.Text strong style={{ fontSize: 16, color: colors.text, display: 'block' }}>
            {order.tableName}
          </Typography.Text>
          <Typography.Text style={{ fontSize: 13, color: colors.textSecondary }}>
            {formatTime(order.createdAt)}
          </Typography.Text>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 10px',
            background: isActive ? colors.primaryLight : colors.background,
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 500,
            color: isActive ? colors.primary : colors.textSecondary
          }}
        >
          {config.icon}
          {config.label}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
          {order.itemsCount} article{order.itemsCount > 1 ? 's' : ''}
        </Typography.Text>
        <Typography.Text strong style={{ fontSize: 16, color: colors.primary }}>
          {centsToEur(order.totalCents)} €
        </Typography.Text>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  RESERVATION CARD COMPONENT
// ═══════════════════════════════════════════════════════════════

function ReservationCard({ 
  reservation, 
  isSelected, 
  onSelect, 
  colors, 
  isDark 
}: { 
  reservation: ReservationSummary; 
  isSelected: boolean; 
  onSelect: () => void;
  colors: any;
  isDark: boolean;
}) {
  const config = RESERVATION_STATUS_CONFIG[reservation.status] || RESERVATION_STATUS_CONFIG.PENDING;

  return (
    <div
      onClick={onSelect}
      style={{
        padding: 20,
        background: isSelected 
          ? (isDark ? colors.backgroundWarm : colors.background) 
          : (isDark ? colors.backgroundWarm : colors.white),
        border: isSelected ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
        borderRadius: 16,
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <Typography.Text strong style={{ fontSize: 16, color: colors.text, display: 'block' }}>
            {reservation.customerName}
          </Typography.Text>
          <Typography.Text style={{ fontSize: 13, color: colors.textSecondary }}>
            {formatDate(reservation.date)} · {reservation.time}
          </Typography.Text>
        </div>
        <div
          style={{
            padding: '4px 10px',
            background: colors.background,
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 500,
            color: config.color === 'success' ? colors.success 
              : config.color === 'error' ? colors.error 
              : colors.textSecondary
          }}
        >
          {config.label}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
          {reservation.partySize} personne{reservation.partySize > 1 ? 's' : ''}
        </Typography.Text>
        <Typography.Text style={{ fontSize: 13, color: colors.primary }}>
          {reservation.tableName}
        </Typography.Text>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function MyTrackingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();

  // Tab from URL or default to 'orders'
  const initialTab = searchParams.get('tab') === 'reservations' ? 'reservations' : 'orders';
  const [activeTab, setActiveTab] = useState<'orders' | 'reservations'>(initialTab);

  // Load history from localStorage
  const [orderHistory, setOrderHistory] = useState<OrderSummary[]>([]);
  const [reservationHistory, setReservationHistory] = useState<ReservationSummary[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedReservationId, setSelectedReservationId] = useState<string | null>(null);

  useEffect(() => {
    setOrderHistory(getOrderHistory());
    setReservationHistory(getReservationHistory());
    setSelectedOrderId(searchParams.get('orderId') || getLastOrderId());
    setSelectedReservationId(searchParams.get('reservationId') || getLastReservationId());
  }, [searchParams]);

  // Fetch selected order details
  const orderQ = useQuery({
    queryKey: ['order', selectedOrderId],
    queryFn: () => getOrder(selectedOrderId!),
    enabled: !!selectedOrderId && activeTab === 'orders',
    refetchInterval: 3000
  });

  const selectedOrder = orderQ.data as Order | undefined;
  const selectedOrderConfig = selectedOrder ? ORDER_STATUS_CONFIG[selectedOrder.status] : null;

  // Calculate total for order
  const orderTotal = useMemo(() => {
    if (!selectedOrder?.items) return 0;
    return selectedOrder.items.reduce((sum, it) => {
      const unit = (it as any).unitPriceCents ?? (it as any).priceCents ?? 0;
      return sum + unit * (it.qty || 0);
    }, 0);
  }, [selectedOrder]);

  const handleTabChange = (tab: 'orders' | 'reservations') => {
    setActiveTab(tab);
    navigate(`/my-tracking?tab=${tab}`, { replace: true });
  };

  const isEmpty = activeTab === 'orders' ? orderHistory.length === 0 : reservationHistory.length === 0;

  return (
    <div style={{ background: isDark ? colors.background : colors.white, minHeight: '100dvh' }}>
      <PublicNavbar />

      {/* Header */}
      <section
        style={{
          padding: isMobile ? '24px 20px 32px' : '40px 60px 48px',
          background: isDark ? colors.backgroundWarm : colors.background
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Typography.Text
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: colors.primary,
              marginBottom: 8
            }}
          >
            Mon espace
          </Typography.Text>
          <Typography.Title
            style={{
              fontSize: isMobile ? 32 : 48,
              fontWeight: 300,
              color: colors.text,
              margin: 0
            }}
          >
            Suivi
          </Typography.Title>
        </div>
      </section>

      {/* Tabs */}
      <section
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: isDark ? colors.background : colors.white,
          borderBottom: `1px solid ${colors.border}`
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '0 20px' : '0 60px' }}>
          <div style={{ display: 'flex', gap: 32 }}>
            <button
              onClick={() => handleTabChange('orders')}
              style={{
                background: 'none',
                border: 'none',
                padding: '16px 0',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 15,
                fontWeight: activeTab === 'orders' ? 600 : 400,
                color: activeTab === 'orders' ? colors.text : colors.textSecondary,
                borderBottom: activeTab === 'orders' ? `2px solid ${colors.text}` : '2px solid transparent',
                transition: 'all 0.2s ease'
              }}
            >
              <ShoppingOutlined />
              Commandes
              {orderHistory.length > 0 && (
                <span
                  style={{
                    background: activeTab === 'orders' ? colors.primary : colors.border,
                    color: activeTab === 'orders' ? colors.white : colors.textSecondary,
                    padding: '2px 8px',
                    borderRadius: 10,
                    fontSize: 12
                  }}
                >
                  {orderHistory.length}
                </span>
              )}
            </button>
            <button
              onClick={() => handleTabChange('reservations')}
              style={{
                background: 'none',
                border: 'none',
                padding: '16px 0',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 15,
                fontWeight: activeTab === 'reservations' ? 600 : 400,
                color: activeTab === 'reservations' ? colors.text : colors.textSecondary,
                borderBottom: activeTab === 'reservations' ? `2px solid ${colors.text}` : '2px solid transparent',
                transition: 'all 0.2s ease'
              }}
            >
              <CalendarOutlined />
              Réservations
              {reservationHistory.length > 0 && (
                <span
                  style={{
                    background: activeTab === 'reservations' ? colors.primary : colors.border,
                    color: activeTab === 'reservations' ? colors.white : colors.textSecondary,
                    padding: '2px 8px',
                    borderRadius: 10,
                    fontSize: 12
                  }}
                >
                  {reservationHistory.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Content */}
      <section style={{ padding: isMobile ? '32px 20px' : '48px 60px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {isEmpty ? (
            <div style={{ textAlign: 'center', padding: 80 }}>
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: colors.background,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 24px'
                }}
              >
                {activeTab === 'orders' ? (
                  <ShoppingOutlined style={{ fontSize: 40, color: colors.textLight }} />
                ) : (
                  <CalendarOutlined style={{ fontSize: 40, color: colors.textLight }} />
                )}
              </div>
              <Typography.Title level={4} style={{ margin: 0, marginBottom: 8, fontWeight: 400, color: colors.text }}>
                {activeTab === 'orders' ? 'Aucune commande' : 'Aucune réservation'}
              </Typography.Title>
              <Typography.Text style={{ color: colors.textSecondary, display: 'block', marginBottom: 32 }}>
                {activeTab === 'orders' 
                  ? 'Passez votre première commande pour la suivre ici'
                  : 'Effectuez une réservation pour la retrouver ici'
                }
              </Typography.Text>
              <Button
                type="primary"
                size="large"
                onClick={() => navigate(activeTab === 'orders' ? '/order' : '/reservation')}
                style={{
                  height: 52,
                  paddingInline: 32,
                  fontWeight: 600,
                  background: isDark ? colors.white : colors.text,
                  color: isDark ? colors.background : colors.white,
                  border: 'none',
                  borderRadius: 12
                }}
              >
                {activeTab === 'orders' ? 'Commander' : 'Réserver'}
                <ArrowRightOutlined style={{ marginLeft: 8 }} />
              </Button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : '340px 1fr',
                gap: 32
              }}
            >
              {/* List */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                    {activeTab === 'orders' ? `${orderHistory.length} commande(s)` : `${reservationHistory.length} réservation(s)`}
                  </Typography.Text>
                  {activeTab === 'orders' && (
                    <Button
                      type="text"
                      size="small"
                      icon={<ReloadOutlined />}
                      onClick={() => orderQ.refetch()}
                      loading={orderQ.isFetching}
                      style={{ color: colors.textSecondary }}
                    />
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {activeTab === 'orders' ? (
                    orderHistory.map((order) => (
                      <OrderCard
                        key={order._id}
                        order={order}
                        isSelected={selectedOrderId === order._id}
                        onSelect={() => setSelectedOrderId(order._id)}
                        colors={colors}
                        isDark={isDark}
                      />
                    ))
                  ) : (
                    reservationHistory.map((resa) => (
                      <ReservationCard
                        key={resa._id}
                        reservation={resa}
                        isSelected={selectedReservationId === resa._id}
                        onSelect={() => setSelectedReservationId(resa._id)}
                        colors={colors}
                        isDark={isDark}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Detail panel */}
              <div
                style={{
                  background: isDark ? colors.backgroundWarm : colors.background,
                  borderRadius: 20,
                  padding: isMobile ? 24 : 32,
                  minHeight: 400
                }}
              >
                {activeTab === 'orders' ? (
                  selectedOrder ? (
                    <>
                      {/* Order header */}
                      <div style={{ marginBottom: 32 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                          <div>
                            <Typography.Text
                              style={{
                                display: 'block',
                                fontSize: 11,
                                fontWeight: 600,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: colors.primary,
                                marginBottom: 4
                              }}
                            >
                              Commande
                            </Typography.Text>
                            <Typography.Title level={3} style={{ margin: 0, fontWeight: 400, color: colors.text }}>
                              {selectedOrder.tableName}
                            </Typography.Title>
                          </div>
                          {selectedOrderConfig && (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '8px 16px',
                                background: selectedOrder.status === 'CANCELLED' ? colors.background : colors.primaryLight,
                                borderRadius: 24,
                                fontSize: 14,
                                fontWeight: 500,
                                color: selectedOrder.status === 'CANCELLED' ? colors.error : colors.primary
                              }}
                            >
                              {selectedOrderConfig.icon}
                              {selectedOrderConfig.label}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Order items */}
                      <div style={{ marginBottom: 24 }}>
                        <Typography.Text
                          style={{
                            display: 'block',
                            fontSize: 11,
                            fontWeight: 600,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            color: colors.textSecondary,
                            marginBottom: 16
                          }}
                        >
                          Articles
                        </Typography.Text>
                        {selectedOrder.items?.map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '12px 0',
                              borderBottom: `1px solid ${colors.border}`
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <span
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: '50%',
                                  background: isDark ? colors.background : colors.white,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: 13,
                                  fontWeight: 600,
                                  color: colors.text
                                }}
                              >
                                {item.qty}
                              </span>
                              <Typography.Text style={{ color: colors.text }}>
                                {(item as any).name || 'Article'}
                              </Typography.Text>
                            </div>
                            <Typography.Text style={{ color: colors.textSecondary }}>
                              {centsToEur(((item as any).unitPriceCents || 0) * item.qty)} €
                            </Typography.Text>
                          </div>
                        ))}
                      </div>

                      {/* Total */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingTop: 16
                        }}
                      >
                        <Typography.Text style={{ fontSize: 16, color: colors.textSecondary }}>
                          Total
                        </Typography.Text>
                        <Typography.Text style={{ fontSize: 32, fontWeight: 300, color: colors.text }}>
                          {centsToEur(orderTotal)} <span style={{ fontSize: 20 }}>€</span>
                        </Typography.Text>
                      </div>
                    </>
                  ) : orderQ.isLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                      <Spin size="large" />
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                      <Typography.Text style={{ color: colors.textSecondary }}>
                        Sélectionnez une commande
                      </Typography.Text>
                    </div>
                  )
                ) : (
                  /* Reservations detail */
                  selectedReservationId && reservationHistory.find(r => r._id === selectedReservationId) ? (
                    (() => {
                      const resa = reservationHistory.find(r => r._id === selectedReservationId)!;
                      const config = RESERVATION_STATUS_CONFIG[resa.status] || RESERVATION_STATUS_CONFIG.PENDING;
                      return (
                        <>
                          <div style={{ marginBottom: 32 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                              <div>
                                <Typography.Text
                                  style={{
                                    display: 'block',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    letterSpacing: '0.1em',
                                    textTransform: 'uppercase',
                                    color: colors.primary,
                                    marginBottom: 4
                                  }}
                                >
                                  Réservation
                                </Typography.Text>
                                <Typography.Title level={3} style={{ margin: 0, fontWeight: 400, color: colors.text }}>
                                  {resa.customerName}
                                </Typography.Title>
                              </div>
                              <div
                                style={{
                                  padding: '8px 16px',
                                  background: colors.background,
                                  borderRadius: 24,
                                  fontSize: 14,
                                  fontWeight: 500,
                                  color: config.color === 'success' ? colors.success 
                                    : config.color === 'error' ? colors.error 
                                    : colors.textSecondary
                                }}
                              >
                                {config.label}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
                            <div>
                              <Typography.Text style={{ display: 'block', fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                                Date
                              </Typography.Text>
                              <Typography.Text strong style={{ fontSize: 16, color: colors.text }}>
                                {formatDate(resa.date)}
                              </Typography.Text>
                            </div>
                            <div>
                              <Typography.Text style={{ display: 'block', fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                                Heure
                              </Typography.Text>
                              <Typography.Text strong style={{ fontSize: 16, color: colors.text }}>
                                {resa.time}
                              </Typography.Text>
                            </div>
                            <div>
                              <Typography.Text style={{ display: 'block', fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                                Personnes
                              </Typography.Text>
                              <Typography.Text strong style={{ fontSize: 16, color: colors.text }}>
                                {resa.partySize}
                              </Typography.Text>
                            </div>
                            <div>
                              <Typography.Text style={{ display: 'block', fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                                Table
                              </Typography.Text>
                              <Typography.Text strong style={{ fontSize: 16, color: colors.text }}>
                                {resa.tableName}
                              </Typography.Text>
                            </div>
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                      <Typography.Text style={{ color: colors.textSecondary }}>
                        Sélectionnez une réservation
                      </Typography.Text>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* CTA */}
          {!isEmpty && (
            <div style={{ textAlign: 'center', marginTop: 48, paddingTop: 32, borderTop: `1px solid ${colors.border}` }}>
              <Button
                size="large"
                onClick={() => navigate(activeTab === 'orders' ? '/order' : '/reservation')}
                style={{
                  height: 52,
                  paddingInline: 32,
                  fontWeight: 500,
                  fontSize: 15,
                  color: colors.text,
                  border: `1px solid ${colors.text}`,
                  borderRadius: 10,
                  background: 'transparent'
                }}
              >
                {activeTab === 'orders' ? 'Nouvelle commande' : 'Nouvelle réservation'}
                <ArrowRightOutlined style={{ marginLeft: 8 }} />
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
