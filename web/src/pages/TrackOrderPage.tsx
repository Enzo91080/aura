/**
 * @file TrackOrderPage.tsx
 * @description
 * Premium order tracking page for Aura.
 *
 * This page provides an elegant, real-time view of order progress,
 * designed to match the premium restaurant experience.
 *
 * Features:
 * - Visual hero section with status overview
 * - Real-time order tracking with automatic refresh
 * - Elegant timeline visualization
 * - Live queue display grouped by status
 * - Personal order highlighting
 *
 * Access:
 * - All users can view the page without authentication
 */

import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Grid,
  Spin,
  Typography,
  Divider
} from 'antd';
import {
  ClockCircleOutlined,
  FireOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { fetchActiveOrders, getOrder, type ActiveOrder } from '../api/endpoints';
import type { Order } from '../api/types';
import { useTheme } from '../contexts/ThemeContext';
import PublicNavbar from '../components/PublicNavbar';
import auraImage from '../assets/smartcafe.png';

const { useBreakpoint } = Grid;

const STATUS_LABELS = {
  NEW: { label: 'En attente', shortLabel: 'Attente', step: 0 },
  PREPARING: { label: 'En préparation', shortLabel: 'Préparation', step: 1 },
  READY: { label: 'Prête', shortLabel: 'Prête', step: 2 }
} as const;

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const myOrderId = searchParams.get('orderId');
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [activeStatus, setActiveStatus] = useState<'NEW' | 'PREPARING' | 'READY'>('NEW');
  const { colors, isDark } = useTheme();

  // Fetch all active orders
  const activeOrdersQ = useQuery({
    queryKey: ['activeOrders'],
    queryFn: fetchActiveOrders,
    refetchInterval: 5000
  });

  // Fetch my order details if I have an ID
  const myOrderQ = useQuery({
    queryKey: ['order', myOrderId],
    queryFn: () => getOrder(myOrderId!),
    enabled: !!myOrderId,
    refetchInterval: 5000
  });

  const activeOrders = activeOrdersQ.data || [];
  const myOrder = myOrderQ.data as Order | undefined;

  // Group orders by status
  const ordersByStatus = useMemo(() => {
    const groups = {
      NEW: [] as ActiveOrder[],
      PREPARING: [] as ActiveOrder[],
      READY: [] as ActiveOrder[]
    };
    activeOrders.forEach((order) => {
      if (order.status in groups) {
        groups[order.status as keyof typeof groups].push(order);
      }
    });
    return groups;
  }, [activeOrders]);

  // Queue position
  const queuePosition = useMemo(() => {
    if (!myOrderId) return null;
    const allWaiting = [...ordersByStatus.NEW, ...ordersByStatus.PREPARING];
    const index = allWaiting.findIndex((o) => o._id === myOrderId);
    return index >= 0 ? index + 1 : null;
  }, [myOrderId, ordersByStatus]);

  const isLoading = activeOrdersQ.isLoading;
  const error = activeOrdersQ.error;

  // Get current step for my order
  const myOrderStep = myOrder && myOrder.status in STATUS_LABELS 
    ? STATUS_LABELS[myOrder.status as keyof typeof STATUS_LABELS].step 
    : 0;

  // Order is finished (served or cancelled)
  const isFinished = myOrder && (myOrder.status === 'SERVED' || myOrder.status === 'CANCELLED');

  return (
    <div style={{ background: isDark ? colors.background : colors.white, minHeight: '100dvh' }}>
      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section
        style={{
          height: myOrder && !isFinished ? (isMobile ? '55dvh' : '50dvh') : (isMobile ? '35dvh' : '40dvh'),
          backgroundImage: `url(${auraImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <PublicNavbar variant="transparent" />

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Bottom gradient with content */}
        <div
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.85) 100%)',
            padding: isMobile ? '60px 24px 32px' : '80px 60px 48px'
          }}
        >
          <div style={{ maxWidth: 1400, margin: '0 auto' }}>
            {/* If user has an active order, show status */}
            {myOrder && !isFinished ? (
              <div style={{ textAlign: 'center' }}>
                <Typography.Text
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.7)',
                    marginBottom: 16
                  }}
                >
                  Votre commande · {myOrder.tableName}
                </Typography.Text>

                {/* Status indicator */}
                <Typography.Title
                  style={{
                    fontSize: isMobile ? 32 : 48,
                    fontWeight: 300,
                    color: '#FFFFFF',
                    margin: 0,
                    marginBottom: 32,
                    lineHeight: 1.1
                  }}
                >
                  {myOrder.status === 'NEW' && 'En attente'}
                  {myOrder.status === 'PREPARING' && (
                    <>En <span style={{ fontWeight: 600 }}>préparation</span></>
                  )}
                  {myOrder.status === 'READY' && (
                    <>
                      <span style={{ fontWeight: 600 }}>Prête</span> à récupérer
                    </>
                  )}
                </Typography.Title>

                {/* Timeline */}
                <div 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    gap: isMobile ? 8 : 16,
                    maxWidth: 500,
                    margin: '0 auto'
                  }}
                >
                  {/* Step 1: En attente */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12 }}>
                    <div
                      style={{
                        width: isMobile ? 40 : 48,
                        height: isMobile ? 40 : 48,
                        borderRadius: '50%',
                        background: myOrderStep >= 0 ? colors.white : 'rgba(255,255,255,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <ClockCircleOutlined 
                        style={{ 
                          fontSize: isMobile ? 18 : 22, 
                          color: myOrderStep >= 0 ? colors.text : 'rgba(255,255,255,0.5)' 
                        }} 
                      />
                    </div>
                    {!isMobile && (
                      <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
                        Reçue
                      </Typography.Text>
                    )}
                  </div>

                  {/* Connector */}
                  <div 
                    style={{ 
                      flex: 1, 
                      height: 2, 
                      maxWidth: 60,
                      background: myOrderStep >= 1 ? colors.white : 'rgba(255,255,255,0.2)'
                    }} 
                  />

                  {/* Step 2: En préparation */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12 }}>
                    <div
                      style={{
                        width: isMobile ? 40 : 48,
                        height: isMobile ? 40 : 48,
                        borderRadius: '50%',
                        background: myOrderStep >= 1 ? colors.white : 'rgba(255,255,255,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <FireOutlined 
                        style={{ 
                          fontSize: isMobile ? 18 : 22, 
                          color: myOrderStep >= 1 ? colors.primary : 'rgba(255,255,255,0.5)' 
                        }} 
                      />
                    </div>
                    {!isMobile && (
                      <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
                        Préparation
                      </Typography.Text>
                    )}
                  </div>

                  {/* Connector */}
                  <div 
                    style={{ 
                      flex: 1, 
                      height: 2, 
                      maxWidth: 60,
                      background: myOrderStep >= 2 ? colors.white : 'rgba(255,255,255,0.2)'
                    }} 
                  />

                  {/* Step 3: Prêt */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12 }}>
                    <div
                      style={{
                        width: isMobile ? 40 : 48,
                        height: isMobile ? 40 : 48,
                        borderRadius: '50%',
                        background: myOrderStep >= 2 ? colors.success : 'rgba(255,255,255,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <CheckCircleOutlined 
                        style={{ 
                          fontSize: isMobile ? 18 : 22, 
                          color: myOrderStep >= 2 ? colors.white : 'rgba(255,255,255,0.5)' 
                        }} 
                      />
                    </div>
                    {!isMobile && (
                      <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
                        Prête
                      </Typography.Text>
                    )}
                  </div>
                </div>

                {/* Queue position */}
                {queuePosition && myOrder.status !== 'READY' && (
                  <Typography.Text
                    style={{
                      display: 'block',
                      marginTop: 24,
                      color: 'rgba(255,255,255,0.6)',
                      fontSize: 14
                    }}
                  >
                    Position dans la file : <span style={{ color: '#FFFFFF', fontWeight: 600 }}>{queuePosition}</span>
                  </Typography.Text>
                )}
              </div>
            ) : (
              /* No active order - show generic title */
              <div>
                <Typography.Text
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.7)',
                    marginBottom: 12
                  }}
                >
                  Suivi en temps réel
                </Typography.Text>
                <Typography.Title
                  style={{
                    fontSize: isMobile ? 36 : 56,
                    fontWeight: 300,
                    color: '#FFFFFF',
                    margin: 0,
                    lineHeight: 1.1
                  }}
                >
                  File d'attente
                </Typography.Title>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CONTENT SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section style={{ padding: isMobile ? '32px 20px' : '56px 60px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {/* Finished order alert */}
          {isFinished && (
            <div 
              style={{ 
                background: myOrder.status === 'SERVED' ? '#E8F5E9' : '#FFF3E8',
                borderRadius: 16,
                padding: isMobile ? '24px' : '32px 40px',
                marginBottom: 32,
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                alignItems: isMobile ? 'flex-start' : 'center',
                justifyContent: 'space-between',
                gap: 20
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: myOrder.status === 'SERVED' ? colors.success : colors.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <CheckCircleOutlined style={{ fontSize: 24, color: '#FFFFFF' }} />
                </div>
                <div>
                  <Typography.Title level={4} style={{ margin: 0, marginBottom: 4, color: colors.text }}>
                    {myOrder.status === 'SERVED' ? 'Commande servie' : 'Commande annulée'}
                  </Typography.Title>
                  <Typography.Text style={{ color: colors.textSecondary }}>
                    {myOrder.status === 'SERVED' ? 'Nous espérons que vous avez apprécié.' : 'Votre commande a été annulée.'}
                  </Typography.Text>
                </div>
              </div>
              <Link to="/order">
                <Button
                  type="primary"
                  size="large"
                  style={{
                    height: 48,
                    paddingInline: 24,
                    fontWeight: 600,
                    background: colors.text,
                    border: 'none',
                    borderRadius: 10
                  }}
                >
                  Nouvelle commande
                </Button>
              </Link>
            </div>
          )}

          {error && (
            <Alert
              type="error"
              showIcon
              message={String((error as any)?.message || 'Erreur lors du chargement')}
              style={{ marginBottom: 32, borderRadius: 12 }}
            />
          )}

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: 80 }}>
              <Spin size="large" />
              <Typography.Text 
                style={{ 
                  display: 'block', 
                  marginTop: 20, 
                  color: colors.textSecondary,
                  fontSize: 16
                }}
              >
                Chargement...
              </Typography.Text>
            </div>
          ) : (
            <>
              {/* Header with refresh */}
              <div 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: isMobile ? 24 : 32
                }}
              >
                <div>
                  <Typography.Title 
                    level={isMobile ? 4 : 3} 
                    style={{ margin: 0, fontWeight: 400, color: colors.text }}
                  >
                    Commandes en cours
                  </Typography.Title>
                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                    Mise à jour automatique
                  </Typography.Text>
                </div>
                <Button
                  type="text"
                  icon={<ReloadOutlined />}
                  onClick={() => activeOrdersQ.refetch()}
                  loading={activeOrdersQ.isFetching}
                  style={{ color: colors.textSecondary }}
                >
                  {!isMobile && 'Actualiser'}
                </Button>
              </div>

              {/* Mobile: Status tabs */}
              {isMobile ? (
                <>
                  {/* Tab navigation */}
                  <div 
                    style={{ 
                      display: 'flex', 
                      gap: 8, 
                      marginBottom: 24,
                      overflowX: 'auto',
                      scrollbarWidth: 'none'
                    }}
                  >
                    {(['NEW', 'PREPARING', 'READY'] as const).map((status) => {
                      const isActive = activeStatus === status;
                      const count = ordersByStatus[status].length;
                      return (
                        <button
                          key={status}
                          onClick={() => setActiveStatus(status)}
                          style={{
                            flex: 1,
                            padding: '14px 16px',
                            border: isActive ? `2px solid ${colors.text}` : `1px solid ${colors.border}`,
                            borderRadius: 12,
                            background: isActive ? colors.text : colors.white,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 4,
                            minWidth: 100
                          }}
                        >
                          <Typography.Text 
                            style={{ 
                              fontSize: 24, 
                              fontWeight: 300, 
                              color: isActive ? colors.white : colors.text 
                            }}
                          >
                            {count}
                          </Typography.Text>
                          <Typography.Text 
                            style={{ 
                              fontSize: 12, 
                              color: isActive ? 'rgba(255,255,255,0.8)' : colors.textSecondary 
                            }}
                          >
                            {STATUS_LABELS[status].shortLabel}
                          </Typography.Text>
                        </button>
                      );
                    })}
                  </div>

                  {/* Orders list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {ordersByStatus[activeStatus].length === 0 ? (
                      <div 
                        style={{ 
                          textAlign: 'center', 
                          padding: 48, 
                          background: colors.background,
                          borderRadius: 16
                        }}
                      >
                        <Typography.Text style={{ color: colors.textSecondary }}>
                          Aucune commande {STATUS_LABELS[activeStatus].shortLabel.toLowerCase()}
                        </Typography.Text>
                      </div>
                    ) : (
                      ordersByStatus[activeStatus].map((order) => (
                        <OrderItem 
                          key={order._id} 
                          order={order} 
                          isHighlighted={order._id === myOrderId}
                          isMobile={isMobile}
                          colors={colors}
                          isDark={isDark}
                        />
                      ))
                    )}
                  </div>
                </>
              ) : (
                /* Desktop: 3 columns */
                <div 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)', 
                    gap: 32 
                  }}
                >
                  {(['NEW', 'PREPARING', 'READY'] as const).map((status) => (
                    <div key={status}>
                      {/* Column header */}
                      <div 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between',
                          marginBottom: 20,
                          paddingBottom: 16,
                          borderBottom: `1px solid ${colors.border}`
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {status === 'NEW' && <ClockCircleOutlined style={{ fontSize: 18, color: colors.text }} />}
                          {status === 'PREPARING' && <FireOutlined style={{ fontSize: 18, color: colors.primary }} />}
                          {status === 'READY' && <CheckCircleOutlined style={{ fontSize: 18, color: colors.success }} />}
                          <Typography.Text strong style={{ fontSize: 16, color: colors.text }}>
                            {STATUS_LABELS[status].label}
                          </Typography.Text>
                        </div>
                        <Typography.Text 
                          style={{ 
                            fontSize: 24, 
                            fontWeight: 300, 
                            color: colors.textSecondary 
                          }}
                        >
                          {ordersByStatus[status].length}
                        </Typography.Text>
                      </div>

                      {/* Orders */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 300 }}>
                        {ordersByStatus[status].length === 0 ? (
                          <div 
                            style={{ 
                              textAlign: 'center', 
                              padding: 40, 
                              background: colors.background,
                              borderRadius: 16
                            }}
                          >
                            <Typography.Text style={{ color: colors.textSecondary }}>
                              Aucune commande
                            </Typography.Text>
                          </div>
                        ) : (
                          ordersByStatus[status].map((order) => (
                            <OrderItem 
                              key={order._id} 
                              order={order} 
                              isHighlighted={order._id === myOrderId}
                              isMobile={false}
                              colors={colors}
                              isDark={isDark}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* CTA to place order */}
              <Divider style={{ margin: isMobile ? '32px 0' : '48px 0', borderColor: colors.border }} />
              
              <div style={{ textAlign: 'center' }}>
                <Typography.Text 
                  style={{ 
                    display: 'block', 
                    marginBottom: 16, 
                    color: colors.textSecondary,
                    fontSize: 15
                  }}
                >
                  Envie de commander ?
                </Typography.Text>
                <Link to="/order">
                  <Button
                    size="large"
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
                    Voir la carte
                    <ArrowRightOutlined style={{ marginLeft: 8 }} />
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════ */}
      <footer
        style={{
          padding: isMobile ? '24px 24px' : '32px 40px',
          background: colors.text,
          textAlign: 'center'
        }}
      >
        <Typography.Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>
          Aura © {new Date().getFullYear()} — L'excellence au bout des doigts
        </Typography.Text>
      </footer>
    </div>
  );
}

/**
 * Order item component for the queue display
 */
function OrderItem({ 
  order, 
  isHighlighted, 
  isMobile,
  colors,
  isDark
}: { 
  order: ActiveOrder; 
  isHighlighted: boolean;
  isMobile: boolean;
  colors: any;
  isDark: boolean;
}) {
  return (
    <div
      style={{
        padding: isMobile ? 16 : 20,
        background: isHighlighted ? colors.background : (isDark ? colors.backgroundWarm : '#FFFFFF'),
        border: isHighlighted ? `2px solid ${colors.text}` : `1px solid ${colors.border}`,
        borderRadius: 14,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}
    >
      <div>
        <Typography.Text 
          strong 
          style={{ 
            fontSize: isMobile ? 16 : 18, 
            color: colors.text,
            display: 'block',
            marginBottom: 4
          }}
        >
          {order.tableName}
        </Typography.Text>
        <Typography.Text style={{ fontSize: 13, color: colors.textSecondary }}>
          {formatTime(order.createdAt)}
        </Typography.Text>
      </div>
      
      {isHighlighted && (
        <div
          style={{
            padding: '6px 12px',
            background: colors.text,
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            color: isDark ? colors.background : '#FFFFFF'
          }}
        >
          Vous
        </div>
      )}
    </div>
  );
}
