/**
 * @file ReservationsAdminPage.tsx
 * @description Admin page for managing reservations.
 */

import React, { useState, useMemo } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Grid,
  Row,
  Space,
  Tag,
  Typography,
  Popconfirm,
  Modal,
  Form,
  Input,
  Select,
  Badge
} from 'antd';
import {
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  LeftOutlined,
  RightOutlined,
  EditOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/fr';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';

// Configure dayjs for French locale and Monday as first day of week
dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.locale('fr');
import {
  fetchReservationsByDate,
  fetchTimeSlots,
  fetchTables,
  updateReservationStatus,
  updateReservation,
  deleteReservation
} from '../api/endpoints';
import type { Reservation, ReservationStatus, Table } from '../api/types';
import { useAuth } from '../utils/auth';
import { useTheme } from '../contexts/ThemeContext';

const { useBreakpoint } = Grid;

const STATUS_LABELS: Record<ReservationStatus, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  CANCELLED: 'Annulée',
  COMPLETED: 'Terminée',
  NO_SHOW: 'Absent'
};

function formatTime(timeSlot: string) {
  return timeSlot;
}

export default function ReservationsAdminPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const canEdit = user?.role === 'MANAGER';
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();

  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [editForm] = Form.useForm();

  // Get status tag style based on theme
  const getStatusStyle = (status: ReservationStatus) => {
    const styles: Record<ReservationStatus, { bg: string; color: string; border: string }> = {
      PENDING: { 
        bg: isDark ? 'rgba(59, 130, 246, 0.15)' : '#e6f4ff', 
        color: isDark ? '#60a5fa' : '#1677ff',
        border: isDark ? 'rgba(59, 130, 246, 0.3)' : '#91caff'
      },
      CONFIRMED: { 
        bg: isDark ? 'rgba(34, 197, 94, 0.15)' : '#f6ffed', 
        color: isDark ? '#4ade80' : '#52c41a',
        border: isDark ? 'rgba(34, 197, 94, 0.3)' : '#b7eb8f'
      },
      CANCELLED: { 
        bg: isDark ? 'rgba(239, 68, 68, 0.15)' : '#fff2f0', 
        color: isDark ? '#f87171' : '#ff4d4f',
        border: isDark ? 'rgba(239, 68, 68, 0.3)' : '#ffccc7'
      },
      COMPLETED: { 
        bg: isDark ? 'rgba(245, 240, 235, 0.1)' : '#fafafa', 
        color: colors.textSecondary,
        border: colors.border
      },
      NO_SHOW: { 
        bg: isDark ? 'rgba(251, 146, 60, 0.15)' : '#fff7e6', 
        color: isDark ? '#fb923c' : '#fa8c16',
        border: isDark ? 'rgba(251, 146, 60, 0.3)' : '#ffd591'
      }
    };
    return styles[status];
  };

  // Fetch reservations for selected date
  const reservationsQ = useQuery({
    queryKey: ['reservations', selectedDate.format('YYYY-MM-DD')],
    queryFn: () => fetchReservationsByDate(selectedDate.format('YYYY-MM-DD')),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch time slots and tables for edit modal
  const timeSlotsQ = useQuery({
    queryKey: ['timeSlots'],
    queryFn: fetchTimeSlots
  });

  const tablesQ = useQuery({
    queryKey: ['tables'],
    queryFn: () => fetchTables(true)
  });

  // Mutations
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateReservationStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Reservation> }) => updateReservation(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
      setEditModalOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteReservation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
    }
  });

  const reservations = reservationsQ.data || [];

  // Group reservations by time slot
  const groupedReservations = useMemo(() => {
    const groups: Record<string, Reservation[]> = {};
    reservations.forEach(r => {
      if (!groups[r.timeSlot]) groups[r.timeSlot] = [];
      groups[r.timeSlot].push(r);
    });
    return groups;
  }, [reservations]);

  const timeSlots = timeSlotsQ.data?.timeSlots || [];

  const openEditModal = (reservation: Reservation) => {
    setEditingReservation(reservation);
    editForm.setFieldsValue({
      customerName: reservation.customerName,
      customerPhone: reservation.customerPhone,
      partySize: reservation.partySize,
      tableId: reservation.tableId,
      timeSlot: reservation.timeSlot,
      status: reservation.status
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingReservation) return;
    const values = await editForm.validateFields();
    await updateMutation.mutateAsync({
      id: editingReservation._id,
      payload: values
    });
  };

  // Calendar navigation
  const goToPrevMonth = () => setSelectedDate(prev => prev.subtract(1, 'month'));
  const goToNextMonth = () => setSelectedDate(prev => prev.add(1, 'month'));
  const goToToday = () => setSelectedDate(dayjs());

  // Generate calendar days (starting from Monday)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = selectedDate.startOf('month');
    // Get the Monday of the week containing the first day of the month
    // dayOfWeek: 0=Sunday, 1=Monday, ..., 6=Saturday
    const dayOfWeek = firstDayOfMonth.day();
    // Calculate offset to get to Monday (if Sunday, go back 6 days, else go back dayOfWeek-1 days)
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const start = firstDayOfMonth.add(mondayOffset, 'day');
    
    const lastDayOfMonth = selectedDate.endOf('month');
    const lastDayOfWeek = lastDayOfMonth.day();
    // Calculate offset to get to Sunday (if already Sunday, stay, else add days to reach Sunday)
    const sundayOffset = lastDayOfWeek === 0 ? 0 : 7 - lastDayOfWeek;
    const end = lastDayOfMonth.add(sundayOffset, 'day');
    
    const days: Dayjs[] = [];
    let current = start;
    while (current.isBefore(end) || current.isSame(end, 'day')) {
      days.push(current);
      current = current.add(1, 'day');
    }
    return days;
  }, [selectedDate]);

  const anyError = reservationsQ.error || statusMutation.error || deleteMutation.error;

  return (
    <Space direction="vertical" size={isMobile ? 14 : 20} style={{ width: '100%' }}>
      {!isMobile && (
        <div>
          <Typography.Title level={3} style={{ marginBottom: 4, color: colors.text }}>
            Réservations
          </Typography.Title>
          <Typography.Text style={{ color: colors.textSecondary }}>
            Gérez les réservations de tables
          </Typography.Text>
        </div>
      )}

      {anyError && (
        <Alert 
          type="error" 
          showIcon 
          message={String((anyError as any)?.message || 'Erreur')} 
          style={{ borderRadius: 10 }} 
        />
      )}

      {/* Mini Calendar */}
      <Card
        style={{ 
          borderRadius: isMobile ? 14 : 18,
          border: `1px solid ${colors.border}`
        }}
        styles={{ body: { padding: isMobile ? 14 : 20 } }}
      >
        {/* Calendar header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: 16
        }}>
          <Button 
            type="text" 
            icon={<LeftOutlined />} 
            onClick={goToPrevMonth}
            style={{ color: colors.textSecondary }}
          />
          <Space>
            <Typography.Text strong style={{ fontSize: 16, color: colors.text }}>
              {selectedDate.format('MMMM YYYY')}
            </Typography.Text>
            <Button size="small" onClick={goToToday} style={{ borderColor: colors.border }}>
              Aujourd'hui
            </Button>
          </Space>
          <Button 
            type="text" 
            icon={<RightOutlined />} 
            onClick={goToNextMonth}
            style={{ color: colors.textSecondary }}
          />
        </div>

        {/* Calendar grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(7, 1fr)', 
          gap: 4,
          textAlign: 'center'
        }}>
          {/* Day headers */}
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
            <Typography.Text 
              key={day} 
              style={{ 
                fontSize: 12, 
                color: colors.textSecondary,
                padding: '8px 0'
              }}
            >
              {day}
            </Typography.Text>
          ))}
          
          {/* Calendar days */}
          {calendarDays.map(day => {
            const dateStr = day.format('YYYY-MM-DD');
            const isCurrentMonth = day.month() === selectedDate.month();
            const isSelected = day.isSame(selectedDate, 'day');
            const isToday = day.isSame(dayjs(), 'day');

            return (
              <div
                key={dateStr}
                onClick={() => setSelectedDate(day)}
                style={{
                  padding: 8,
                  borderRadius: 8,
                  cursor: 'pointer',
                  background: isSelected ? colors.primary : 'transparent',
                  border: isToday && !isSelected ? `2px solid ${colors.primary}` : '2px solid transparent',
                  opacity: isCurrentMonth ? 1 : 0.4
                }}
              >
                <Typography.Text style={{
                  fontSize: 14,
                  color: isSelected ? (isDark ? '#1A1714' : '#FFFFFF') : colors.text,
                  fontWeight: isToday || isSelected ? 600 : 400
                }}>
                  {day.date()}
                </Typography.Text>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Reservations for selected date */}
      <Card
        title={
          <Space>
            <CalendarOutlined style={{ color: colors.primary }} />
            <span style={{ color: colors.text }}>
              {selectedDate.format('dddd D MMMM YYYY')}
            </span>
            <Badge 
              count={reservations.length} 
              style={{ backgroundColor: colors.primary }}
              showZero
            />
          </Space>
        }
        style={{ 
          borderRadius: isMobile ? 14 : 18,
          border: `1px solid ${colors.border}`
        }}
        styles={{ 
          header: { borderBottom: `1px solid ${colors.border}` },
          body: { padding: isMobile ? 14 : 20 } 
        }}
      >
        {reservations.length === 0 ? (
          <Empty 
            description={<span style={{ color: colors.textSecondary }}>Aucune réservation pour cette date</span>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            {timeSlots.map(slot => {
              const slotReservations = groupedReservations[slot];
              if (!slotReservations || slotReservations.length === 0) return null;

              return (
                <div key={slot}>
                  <Typography.Text style={{ 
                    display: 'block',
                    fontSize: 13,
                    color: colors.textSecondary,
                    marginBottom: 8
                  }}>
                    <ClockCircleOutlined style={{ marginRight: 6 }} />
                    {formatTime(slot)}
                  </Typography.Text>
                  
                  <Space direction="vertical" size={8} style={{ width: '100%' }}>
                    {slotReservations.map(reservation => (
                      <Card
                        key={reservation._id}
                        size="small"
                        style={{
                          borderRadius: 12,
                          border: `1px solid ${colors.border}`,
                          borderLeft: `4px solid ${
                            reservation.status === 'CONFIRMED' ? colors.success :
                            reservation.status === 'CANCELLED' ? colors.error :
                            reservation.status === 'NO_SHOW' ? colors.accent :
                            colors.primary
                          }`
                        }}
                        styles={{ body: { padding: isMobile ? 12 : 16 } }}
                      >
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          flexWrap: 'wrap',
                          gap: 12
                        }}>
                          <div style={{ flex: 1, minWidth: 200 }}>
                            <Space size={12} align="start">
                              <div>
                                <Typography.Text strong style={{ 
                                  fontSize: 16, 
                                  color: colors.text,
                                  display: 'block'
                                }}>
                                  {reservation.customerName}
                                </Typography.Text>
                                <Space size={16} style={{ marginTop: 4 }}>
                                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                                    <UserOutlined style={{ marginRight: 4 }} />
                                    {reservation.partySize} pers.
                                  </Typography.Text>
                                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                                    {reservation.table?.name || 'Table ?'}
                                  </Typography.Text>
                                </Space>
                                <div style={{ marginTop: 4 }}>
                                  <Typography.Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                                    <PhoneOutlined style={{ marginRight: 4 }} />
                                    {reservation.customerPhone}
                                  </Typography.Text>
                                </div>
                                {reservation.note && (
                                  <Typography.Text style={{ 
                                    color: colors.textSecondary, 
                                    fontSize: 12,
                                    display: 'block',
                                    marginTop: 8,
                                    fontStyle: 'italic'
                                  }}>
                                    "{reservation.note}"
                                  </Typography.Text>
                                )}
                              </div>
                            </Space>
                          </div>

                          <Space direction="vertical" size={8} align="end">
                            <Tag 
                              style={{ 
                                background: getStatusStyle(reservation.status).bg,
                                color: getStatusStyle(reservation.status).color,
                                border: `1px solid ${getStatusStyle(reservation.status).border}`,
                                margin: 0
                              }}
                            >
                              {STATUS_LABELS[reservation.status]}
                            </Tag>
                            
                            <Space size={4}>
                              {reservation.status === 'CONFIRMED' && (
                                <>
                                  <Button
                                    size="small"
                                    icon={<CheckCircleOutlined />}
                                    onClick={() => statusMutation.mutate({ 
                                      id: reservation._id, 
                                      status: 'COMPLETED' 
                                    })}
                                    style={{ borderColor: colors.success, color: colors.success }}
                                  >
                                    {!isMobile && 'Arrivé'}
                                  </Button>
                                  <Button
                                    size="small"
                                    icon={<CloseCircleOutlined />}
                                    onClick={() => statusMutation.mutate({ 
                                      id: reservation._id, 
                                      status: 'NO_SHOW' 
                                    })}
                                    style={{ borderColor: colors.accent, color: colors.accent }}
                                  >
                                    {!isMobile && 'Absent'}
                                  </Button>
                                </>
                              )}
                              
                              {canEdit && (
                                <>
                                  <Button
                                    size="small"
                                    icon={<EditOutlined />}
                                    onClick={() => openEditModal(reservation)}
                                    style={{ borderColor: colors.border }}
                                  />
                                  <Popconfirm
                                    title="Supprimer cette réservation ?"
                                    okText="Supprimer"
                                    cancelText="Annuler"
                                    onConfirm={() => deleteMutation.mutate(reservation._id)}
                                    okButtonProps={{ danger: true }}
                                  >
                                    <Button
                                      size="small"
                                      danger
                                      icon={<DeleteOutlined />}
                                    />
                                  </Popconfirm>
                                </>
                              )}
                            </Space>
                          </Space>
                        </div>
                      </Card>
                    ))}
                  </Space>
                </div>
              );
            })}
          </Space>
        )}
      </Card>

      {/* Edit Modal */}
      <Modal
        title={<span style={{ color: colors.text }}>Modifier la réservation</span>}
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={handleEditSubmit}
        okText="Enregistrer"
        cancelText="Annuler"
        okButtonProps={{ 
          loading: updateMutation.isPending,
          style: { background: colors.gradient, border: 'none' }
        }}
        width={520}
      >
        <Form form={editForm} layout="vertical" requiredMark={false}>
          {/* Row 1: Nom + Téléphone */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label={<span style={{ color: colors.text }}>Nom</span>} 
                name="customerName"
                rules={[{ required: true, message: 'Nom requis' }]}
              >
                <Input style={{ borderColor: colors.border }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label={<span style={{ color: colors.text }}>Téléphone</span>} 
                name="customerPhone"
                rules={[{ required: true, message: 'Téléphone requis' }]}
              >
                <Input style={{ borderColor: colors.border }} />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 2: Personnes + Table */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label={<span style={{ color: colors.text }}>Personnes</span>} 
                name="partySize"
                rules={[{ required: true, message: 'Requis' }]}
              >
                <Select
                  options={[1,2,3,4,5,6,7,8,9,10].map(n => ({ value: n, label: `${n} pers.` }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label={<span style={{ color: colors.text }}>Table</span>} 
                name="tableId"
                rules={[{ required: true, message: 'Table requise' }]}
              >
                <Select
                  options={tablesQ.data?.map((t: Table) => ({ value: t._id, label: `${t.name} (${t.capacity} pl.)` }))}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 3: Créneau + Statut */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label={<span style={{ color: colors.text }}>Créneau</span>} 
                name="timeSlot"
                rules={[{ required: true, message: 'Créneau requis' }]}
              >
                <Select
                  options={timeSlotsQ.data?.timeSlots.map((slot: string) => ({ value: slot, label: slot }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label={<span style={{ color: colors.text }}>Statut</span>} 
                name="status"
              >
                <Select
                  options={[
                    { value: 'PENDING', label: 'En attente' },
                    { value: 'CONFIRMED', label: 'Confirmée' },
                    { value: 'CANCELLED', label: 'Annulée' },
                    { value: 'COMPLETED', label: 'Terminée' },
                    { value: 'NO_SHOW', label: 'Absent' }
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </Space>
  );
}
