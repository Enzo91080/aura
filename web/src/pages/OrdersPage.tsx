/**
 * @file OrdersPage.tsx
 * @description
 * Order tracking and management page for Aura.
 *
 * This page allows restaurant staff to monitor and process customer orders
 * in real time. Orders are displayed in a Kanban-style workflow.
 */

import React, { useMemo, useState } from 'react';
import { Alert, Grid, Tooltip, Typography } from 'antd';
import { 
  ClockCircleOutlined, 
  FireOutlined, 
  CheckCircleOutlined, 
  CarryOutOutlined,
  CloseCircleOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  MessageOutlined,
  InboxOutlined
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Order, OrderStatus } from '../api/types';
import { fetchOrders, updateOrderStatus } from '../api/endpoints';
import { useTheme } from '../contexts/ThemeContext';

const { useBreakpoint } = Grid;

// Workflow columns: only active statuses
const WORKFLOW_STATUSES: OrderStatus[] = ['NEW', 'PREPARING', 'READY'];
const ARCHIVE_STATUSES: OrderStatus[] = ['SERVED', 'CANCELLED'];

// Previous status mapping for "undo" functionality
const PREV_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PREPARING: 'NEW',
  READY: 'PREPARING',
  SERVED: 'READY'
};

function centsToEur(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',');
}

function getElapsedMinutes(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / 60000);
}

type ViewMode = 'active' | 'archive';

export default function OrdersPage() {
  const qc = useQueryClient();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const isLarge = screens.lg;
  const { colors, isDark } = useTheme();
  const [viewMode, setViewMode] = useState<ViewMode>('active');

  const STATUS_CONFIG: Record<OrderStatus, { 
    label: string; 
    shortLabel: string;
    color: string; 
    icon: React.ReactNode; 
    nextStatus?: OrderStatus; 
    nextIcon?: React.ReactNode;
  }> = {
    NEW: { 
      label: 'Nouvelles', 
      shortLabel: 'Nouvelles',
      color: isDark ? '#60a5fa' : '#3b82f6',
      icon: <ClockCircleOutlined />,
      nextStatus: 'PREPARING',
      nextIcon: <FireOutlined />
    },
    PREPARING: { 
      label: 'En préparation', 
      shortLabel: 'Préparation',
      color: isDark ? '#fb923c' : '#f97316',
      icon: <FireOutlined />,
      nextStatus: 'READY',
      nextIcon: <CheckCircleOutlined />
    },
    READY: { 
      label: 'Prêtes à servir', 
      shortLabel: 'Prêtes',
      color: isDark ? '#4ade80' : '#22c55e',
      icon: <CheckCircleOutlined />,
      nextStatus: 'SERVED',
      nextIcon: <CarryOutOutlined />
    },
    SERVED: { 
      label: 'Servies', 
      shortLabel: 'Servies',
      color: colors.textLight,
      icon: <CarryOutOutlined />
    },
    CANCELLED: { 
      label: 'Annulées', 
      shortLabel: 'Annulées',
      color: isDark ? '#f87171' : '#ef4444',
      icon: <CloseCircleOutlined />
    }
  };

  // Fetch all workflow orders at once
  const newQ = useQuery({
    queryKey: ['orders', 'NEW'],
    queryFn: () => fetchOrders('NEW'),
    refetchInterval: 3000
  });
  const preparingQ = useQuery({
    queryKey: ['orders', 'PREPARING'],
    queryFn: () => fetchOrders('PREPARING'),
    refetchInterval: 3000
  });
  const readyQ = useQuery({
    queryKey: ['orders', 'READY'],
    queryFn: () => fetchOrders('READY'),
    refetchInterval: 3000
  });
  const servedQ = useQuery({
    queryKey: ['orders', 'SERVED'],
    queryFn: () => fetchOrders('SERVED'),
    refetchInterval: 30000
  });
  const cancelledQ = useQuery({
    queryKey: ['orders', 'CANCELLED'],
    queryFn: () => fetchOrders('CANCELLED'),
    refetchInterval: 30000
  });

  const ordersByStatus: Record<OrderStatus, Order[]> = useMemo(() => ({
    NEW: (newQ.data || []) as Order[],
    PREPARING: (preparingQ.data || []) as Order[],
    READY: (readyQ.data || []) as Order[],
    SERVED: (servedQ.data || []) as Order[],
    CANCELLED: (cancelledQ.data || []) as Order[]
  }), [newQ.data, preparingQ.data, readyQ.data, servedQ.data, cancelledQ.data]);

  // Count totals for tabs
  const activeCount = ordersByStatus.NEW.length + ordersByStatus.PREPARING.length + ordersByStatus.READY.length;
  const archiveCount = ordersByStatus.SERVED.length + ordersByStatus.CANCELLED.length;

  const upd = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => updateOrderStatus(id, status),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['orders'] });
    }
  });

  const anyError = newQ.error || preparingQ.error || readyQ.error;

  // Compact order card component
  const OrderCard = ({ order, status }: { order: Order; status: OrderStatus }) => {
    const config = STATUS_CONFIG[status];
    const elapsed = getElapsedMinutes(order.createdAt);
    const isUrgent = status === 'NEW' && elapsed > 5;
    const isArchive = ARCHIVE_STATUSES.includes(status);
    const prevStatus = PREV_STATUS[status];

    return (
      <div
        style={{
          background: isDark ? colors.background : '#FFFFFF',
          borderRadius: 12,
          padding: isMobile ? 12 : 14,
          border: `1px solid ${isDark ? colors.border : '#E5E7EB'}`,
          transition: 'all 0.15s ease'
        }}
      >
        {/* Row 1: Table + Time */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: 8
        }}>
          <Typography.Text strong style={{ 
            fontSize: 15, 
            color: colors.text 
          }}>
            {order.tableName}
          </Typography.Text>
          <Typography.Text style={{ 
            fontSize: 12, 
            color: isUrgent ? STATUS_CONFIG.CANCELLED.color : colors.textSecondary,
            fontWeight: isUrgent ? 600 : 400
          }}>
            {elapsed < 1 ? 'à l\'instant' : `${elapsed} min`}
          </Typography.Text>
        </div>

        {/* Row 2: Items (compact) */}
        <div style={{ marginBottom: order.note ? 8 : 10 }}>
          <Typography.Text style={{ 
            fontSize: 13, 
            color: colors.textSecondary,
            lineHeight: 1.5
          }}>
            {order.items.map((it, idx) => (
              <span key={`${order._id}-${it.productId}`}>
                <span style={{ color: colors.text, fontWeight: 500 }}>{it.qty}×</span> {it.name}
                {idx < order.items.length - 1 && ', '}
              </span>
            ))}
          </Typography.Text>
        </div>

        {/* Row 3: Note (if any) */}
        {order.note && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'flex-start', 
            gap: 6,
            marginBottom: 10,
            padding: '6px 8px',
            background: isDark ? 'rgba(251, 191, 36, 0.1)' : '#FFFBEB',
            borderRadius: 6,
            fontSize: 12
          }}>
            <MessageOutlined style={{ color: '#F59E0B', marginTop: 1, fontSize: 11 }} />
            <Typography.Text style={{ fontSize: 12, color: colors.text, lineHeight: 1.4 }}>
              {order.note}
            </Typography.Text>
          </div>
        )}

        {/* Row 4: Price + Actions */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center'
        }}>
          <Typography.Text style={{ 
            fontSize: 14, 
            fontWeight: 600, 
            color: colors.text 
          }}>
            {centsToEur(order.totalCents)} €
          </Typography.Text>

          <div style={{ display: 'flex', gap: 6 }}>
            {/* Undo button - go to previous status */}
            {prevStatus && (
              <Tooltip title={`Revenir à ${STATUS_CONFIG[prevStatus].shortLabel.toLowerCase()}`}>
                <button
                  onClick={() => upd.mutate({ id: order._id, status: prevStatus })}
                  disabled={upd.isPending}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    border: `1px solid ${colors.border}`,
                    background: isDark ? colors.backgroundWarm : colors.background,
                    color: colors.textSecondary,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <ArrowLeftOutlined />
                </button>
              </Tooltip>
            )}

            {/* Cancel button - only for NEW orders */}
            {status === 'NEW' && (
              <Tooltip title="Annuler">
                <button
                  onClick={() => upd.mutate({ id: order._id, status: 'CANCELLED' })}
                  disabled={upd.isPending}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    border: `1px solid ${isDark ? 'rgba(239, 68, 68, 0.3)' : '#FEE2E2'}`,
                    background: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEF2F2',
                    color: STATUS_CONFIG.CANCELLED.color,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <CloseCircleOutlined />
                </button>
              </Tooltip>
            )}

            {/* Next status button */}
            {config.nextStatus && !isArchive && (
              <Tooltip title={`Passer en ${STATUS_CONFIG[config.nextStatus].shortLabel.toLowerCase()}`}>
                <button
                  onClick={() => upd.mutate({ id: order._id, status: config.nextStatus! })}
                  disabled={upd.isPending}
                  style={{
                    height: 28,
                    paddingInline: 10,
                    borderRadius: 6,
                    border: 'none',
                    background: config.color,
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 500,
                    transition: 'all 0.15s ease'
                  }}
                >
                  {config.nextIcon}
                  <ArrowRightOutlined style={{ fontSize: 10 }} />
                </button>
              </Tooltip>
            )}

            {/* Restore button for archived orders */}
            {isArchive && status === 'SERVED' && (
              <Tooltip title="Remettre en prête">
                <button
                  onClick={() => upd.mutate({ id: order._id, status: 'READY' })}
                  disabled={upd.isPending}
                  style={{
                    height: 28,
                    paddingInline: 10,
                    borderRadius: 6,
                    border: `1px solid ${colors.border}`,
                    background: isDark ? colors.backgroundWarm : colors.background,
                    color: colors.textSecondary,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 500,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <ArrowLeftOutlined style={{ fontSize: 10 }} />
                  Restaurer
                </button>
              </Tooltip>
            )}

            {/* Restore cancelled to NEW */}
            {status === 'CANCELLED' && (
              <Tooltip title="Remettre en nouvelle">
                <button
                  onClick={() => upd.mutate({ id: order._id, status: 'NEW' })}
                  disabled={upd.isPending}
                  style={{
                    height: 28,
                    paddingInline: 10,
                    borderRadius: 6,
                    border: `1px solid ${colors.border}`,
                    background: isDark ? colors.backgroundWarm : colors.background,
                    color: colors.textSecondary,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 500,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <ArrowLeftOutlined style={{ fontSize: 10 }} />
                  Restaurer
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Column component
  const StatusColumn = ({ status, orders: columnOrders }: { status: OrderStatus; orders: Order[] }) => {
    const config = STATUS_CONFIG[status];

    return (
      <div style={{ 
        flex: 1,
        minWidth: isMobile ? '100%' : 280,
        maxWidth: isMobile ? '100%' : 400
      }}>
        {/* Column header */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 8,
          marginBottom: 12,
          paddingBottom: 10,
          borderBottom: `2px solid ${config.color}`
        }}>
          <span style={{ color: config.color, fontSize: 16 }}>{config.icon}</span>
          <Typography.Text strong style={{ 
            fontSize: 14, 
            color: colors.text,
            flex: 1
          }}>
            {isLarge ? config.label : config.shortLabel}
          </Typography.Text>
          <div style={{
            background: config.color,
            color: '#FFFFFF',
            fontSize: 12,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 10,
            minWidth: 24,
            textAlign: 'center'
          }}>
            {columnOrders.length}
          </div>
        </div>

        {/* Orders list */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: 10,
          maxHeight: isMobile ? 'none' : 'calc(100vh - 280px)',
          overflowY: 'auto',
          paddingRight: 4
        }}>
          {columnOrders.length === 0 ? (
            <div style={{ 
              padding: 20, 
              textAlign: 'center',
              color: colors.textSecondary,
              fontSize: 13,
              background: isDark ? colors.backgroundWarm : colors.background,
              borderRadius: 10
            }}>
              Aucune commande
            </div>
          ) : (
            columnOrders.map(order => (
              <OrderCard key={order._id} order={order} status={status} />
            ))
          )}
        </div>
      </div>
    );
  };

  // Tab button style
  const tabStyle = (isActive: boolean) => ({
    flex: 1,
    padding: isMobile ? '12px 16px' : '14px 24px',
    border: 'none',
    borderRadius: 12,
    background: isActive 
      ? (isDark ? colors.primary : colors.text)
      : 'transparent',
    color: isActive 
      ? (isDark ? '#1A1714' : '#FFFFFF')
      : colors.textSecondary,
    fontSize: isMobile ? 14 : 15,
    fontWeight: isActive ? 600 : 500,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'all 0.2s ease'
  });

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      {!isMobile && (
        <div style={{ marginBottom: 20 }}>
          <Typography.Title level={3} style={{ marginBottom: 4, color: colors.text }}>
            Commandes
          </Typography.Title>
          <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            Mise à jour automatique
          </Typography.Text>
        </div>
      )}

      {anyError && (
        <Alert 
          type="error" 
          showIcon 
          message={String((anyError as any)?.message || 'Erreur')} 
          style={{ borderRadius: 10, marginBottom: 16 }}
        />
      )}

      {/* Section toggle tabs */}
      <div style={{ 
        display: 'flex',
        gap: 8,
        padding: 6,
        background: isDark ? colors.backgroundWarm : colors.background,
        borderRadius: 14,
        marginBottom: 20,
        border: `1px solid ${colors.border}`
      }}>
        <button
          onClick={() => setViewMode('active')}
          style={tabStyle(viewMode === 'active')}
        >
          <FireOutlined />
          <span>En cours</span>
          <span style={{
            background: viewMode === 'active' 
              ? 'rgba(255,255,255,0.2)' 
              : (isDark ? colors.background : colors.backgroundDark),
            padding: '2px 8px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600
          }}>
            {activeCount}
          </span>
        </button>
        <button
          onClick={() => setViewMode('archive')}
          style={tabStyle(viewMode === 'archive')}
        >
          <InboxOutlined />
          <span>Archivées</span>
          <span style={{
            background: viewMode === 'archive' 
              ? 'rgba(255,255,255,0.2)' 
              : (isDark ? colors.background : colors.backgroundDark),
            padding: '2px 8px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600
          }}>
            {archiveCount}
          </span>
        </button>
      </div>

      {/* Content based on view mode */}
      {viewMode === 'active' ? (
        // Active orders - Kanban
        isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {WORKFLOW_STATUSES.map(status => (
              <StatusColumn 
                key={status} 
                status={status} 
                orders={ordersByStatus[status]} 
              />
            ))}
          </div>
        ) : (
          <div style={{ 
            display: 'flex', 
            gap: 20,
            alignItems: 'flex-start'
          }}>
            {WORKFLOW_STATUSES.map(status => (
              <StatusColumn 
                key={status} 
                status={status} 
                orders={ordersByStatus[status]} 
              />
            ))}
          </div>
        )
      ) : (
        // Archived orders
        isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {ARCHIVE_STATUSES.map(status => (
              <StatusColumn 
                key={status} 
                status={status} 
                orders={ordersByStatus[status]} 
              />
            ))}
          </div>
        ) : (
          <div style={{ 
            display: 'flex', 
            gap: 20,
            alignItems: 'flex-start'
          }}>
            {ARCHIVE_STATUSES.map(status => (
              <StatusColumn 
                key={status} 
                status={status} 
                orders={ordersByStatus[status]} 
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
