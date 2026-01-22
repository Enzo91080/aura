/**
 * @file ReservationPage.tsx
 * @description Premium reservation page for Aura.
 * Allows customers to book a table by selecting date, time, party size.
 */

import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, 
  Button, 
  Space, 
  Grid, 
  Steps, 
  Input, 
  Alert,
  message
} from 'antd';
import { 
  CalendarOutlined, 
  ClockCircleOutlined, 
  UserOutlined,
  CheckCircleOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  PhoneOutlined,
  TableOutlined,
  EditOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTheme } from '../contexts/ThemeContext';
import PublicNavbar from '../components/PublicNavbar';
import { 
  fetchTimeSlots, 
  fetchAvailableTables, 
  createReservation 
} from '../api/endpoints';
import type { Table, CreateReservationPayload } from '../api/types';

import auraImage from '../assets/smartcafe.png';

const { useBreakpoint } = Grid;

// Generate next 30 days
const generateDates = () => {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(date);
  }
  return dates;
};

const formatDateLabel = (date: Date) => {
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  return {
    day: days[date.getDay()],
    date: date.getDate(),
    month: months[date.getMonth()],
    full: date.toISOString().split('T')[0]
  };
};

const formatDateFull = (date: Date) => {
  return date.toLocaleDateString('fr-FR', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long' 
  });
};

export default function ReservationPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { colors, isDark } = useTheme();
  const navigate = useNavigate();

  // Steps: 0 = Date & Time, 1 = Table, 2 = Details, 3 = Confirmation
  const [currentStep, setCurrentStep] = useState(0);
  
  // Form state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(2);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  
  // Success state
  const [reservationComplete, setReservationComplete] = useState(false);
  const [createdReservation, setCreatedReservation] = useState<any>(null);

  const dates = useMemo(() => generateDates(), []);
  const timeSlotsRef = useRef<HTMLDivElement>(null);

  // Fetch time slots
  const timeSlotsQ = useQuery({
    queryKey: ['timeSlots'],
    queryFn: fetchTimeSlots
  });

  // Filter out past time slots if selected date is today
  const availableSlots = useMemo(() => {
    if (!timeSlotsQ.data) return { lunchSlots: [], dinnerSlots: [] };
    
    const isToday = selectedDate?.toDateString() === new Date().toDateString();
    
    if (!isToday) {
      return {
        lunchSlots: timeSlotsQ.data.lunchSlots,
        dinnerSlots: timeSlotsQ.data.dinnerSlots
      };
    }

    // Filter based on current time
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    const filterPastSlots = (slots: string[]) => {
      return slots.filter(slot => {
        const [hour, minute] = slot.split(':').map(Number);
        // Slot is available if it's after current time
        return hour > currentHour || (hour === currentHour && minute > currentMinute);
      });
    };

    return {
      lunchSlots: filterPastSlots(timeSlotsQ.data.lunchSlots),
      dinnerSlots: filterPastSlots(timeSlotsQ.data.dinnerSlots)
    };
  }, [timeSlotsQ.data, selectedDate]);

  // Fetch available tables when date and time are selected
  const tablesQ = useQuery({
    queryKey: ['availableTables', selectedDate?.toISOString(), selectedTimeSlot, partySize],
    queryFn: () => fetchAvailableTables(
      selectedDate!.toISOString().split('T')[0],
      selectedTimeSlot!,
      partySize
    ),
    enabled: !!selectedDate && !!selectedTimeSlot
  });

  // Create reservation mutation
  const reservationMutation = useMutation({
    mutationFn: (payload: CreateReservationPayload) => createReservation(payload),
    onSuccess: (data) => {
      // Save to local tracking store
      import('../utils/trackingStore').then(({ addReservationToHistory }) => {
        addReservationToHistory({
          _id: data._id || data.reservation?._id,
          date: selectedDate?.toISOString().split('T')[0] || '',
          time: selectedTimeSlot || '',
          partySize,
          tableName: selectedTable?.name || '',
          customerName: customerName.trim(),
          status: 'CONFIRMED',
          createdAt: new Date().toISOString()
        });
      });
      
      setCreatedReservation(data);
      setReservationComplete(true);
      message.success('Réservation confirmée !');
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || 'Erreur lors de la réservation');
    }
  });

  const handleSubmit = () => {
    if (!selectedDate || !selectedTimeSlot || !selectedTable) return;

    reservationMutation.mutate({
      tableId: selectedTable._id,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      date: selectedDate.toISOString().split('T')[0],
      timeSlot: selectedTimeSlot,
      partySize
    });
  };

  const canProceedStep0 = selectedDate && selectedTimeSlot;
  const canProceedStep1 = selectedTable;
  const canProceedStep2 = customerName.trim().length >= 2 && customerPhone.trim().length >= 8;

  const handleNext = () => {
    if (currentStep === 0 && canProceedStep0) {
      setCurrentStep(1);
    } else if (currentStep === 1 && canProceedStep1) {
      setCurrentStep(2);
    } else if (currentStep === 2 && canProceedStep2) {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetForm = () => {
    setCurrentStep(0);
    setSelectedDate(null);
    setSelectedTimeSlot(null);
    setPartySize(2);
    setSelectedTable(null);
    setCustomerName('');
    setCustomerPhone('');
    setReservationComplete(false);
    setCreatedReservation(null);
  };

  // Confirmation screen
  if (reservationComplete && createdReservation) {
    return (
      <div style={{ background: isDark ? colors.background : '#FFFFFF', minHeight: '100dvh' }}>
        <section
          style={{
            height: '100dvh',
            backgroundImage: `url(${auraImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%)'
          }} />
          
          <PublicNavbar variant="transparent" />

          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 10,
            padding: isMobile ? 20 : 40
          }}>
            <div style={{
              background: isDark ? colors.background : '#FFFFFF',
              borderRadius: 24,
              padding: isMobile ? '40px 24px' : '56px 48px',
              maxWidth: 500,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 24px 64px rgba(0,0,0,0.2)'
            }}>
              <div style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: colors.success,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px'
              }}>
                <CheckCircleOutlined style={{ fontSize: 40, color: '#FFFFFF' }} />
              </div>

              <Typography.Title level={2} style={{ 
                margin: 0, 
                marginBottom: 8, 
                color: colors.text,
                fontWeight: 300
              }}>
                Réservation confirmée
              </Typography.Title>
              <Typography.Text style={{ color: colors.textSecondary, fontSize: 16 }}>
                Nous avons hâte de vous accueillir
              </Typography.Text>

              <div style={{
                marginTop: 32,
                padding: 24,
                background: isDark ? colors.backgroundWarm : colors.background,
                borderRadius: 16
              }}>
                <Space direction="vertical" size={16} style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text style={{ color: colors.textSecondary }}>Date</Typography.Text>
                    <Typography.Text strong style={{ color: colors.text }}>
                      {selectedDate && formatDateFull(selectedDate)}
                    </Typography.Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text style={{ color: colors.textSecondary }}>Heure</Typography.Text>
                    <Typography.Text strong style={{ color: colors.text }}>{selectedTimeSlot}</Typography.Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text style={{ color: colors.textSecondary }}>Personnes</Typography.Text>
                    <Typography.Text strong style={{ color: colors.text }}>{partySize}</Typography.Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text style={{ color: colors.textSecondary }}>Table</Typography.Text>
                    <Typography.Text strong style={{ color: colors.text }}>{selectedTable?.name}</Typography.Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text style={{ color: colors.textSecondary }}>Nom</Typography.Text>
                    <Typography.Text strong style={{ color: colors.text }}>{customerName}</Typography.Text>
                  </div>
                </Space>
              </div>

              <Button
                size="large"
                icon={<CalendarOutlined />}
                onClick={() => navigate(`/my-tracking?tab=reservations&reservationId=${createdReservation._id || createdReservation.reservation?._id}`)}
                style={{
                  marginTop: 32,
                  height: 52,
                  paddingInline: 40,
                  borderRadius: 12,
                  fontWeight: 600,
                  background: isDark ? colors.primary : colors.text,
                  color: isDark ? '#1A1A1A' : '#FFFFFF',
                  border: 'none'
                }}
              >
                Voir mes réservations
              </Button>
              <Button
                size="large"
                type="text"
                onClick={() => navigate('/')}
                style={{
                  marginTop: 12,
                  height: 48,
                  fontWeight: 500,
                  color: colors.textSecondary
                }}
              >
                Retour à l'accueil
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div style={{ background: isDark ? colors.background : '#FFFFFF', minHeight: '100dvh' }}>
      {/* Hero Section */}
      <section
        style={{
          height: isMobile ? '30dvh' : '35dvh',
          backgroundImage: `url(${auraImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.7) 100%)'
        }} />
        
        <PublicNavbar variant="transparent" />

        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          position: 'relative',
          zIndex: 10,
          padding: isMobile ? '0 20px 32px' : '0 40px 48px',
          maxWidth: 1200,
          margin: '0 auto',
          width: '100%'
        }}>
          <Typography.Text style={{
            fontSize: 12,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)',
            marginBottom: 12
          }}>
            Réservation
          </Typography.Text>
          <Typography.Title style={{
            fontSize: isMobile ? 32 : 48,
            fontWeight: 300,
            color: '#FFFFFF',
            margin: 0,
            lineHeight: 1.1
          }}>
            Réservez votre table
          </Typography.Title>
        </div>
      </section>

      {/* Main Content */}
      <div style={{
        maxWidth: 800,
        margin: '0 auto',
        padding: isMobile ? '32px 20px 60px' : '48px 40px 80px'
      }}>
        {/* Steps indicator */}
        <Steps
          current={currentStep}
          size="small"
          style={{ marginBottom: isMobile ? 32 : 48 }}
          items={[
            { title: isMobile ? '' : 'Date & Heure' },
            { title: isMobile ? '' : 'Table' },
            { title: isMobile ? '' : 'Coordonnées' }
          ]}
        />

        {/* Step 0: Date & Time Selection */}
        {currentStep === 0 && (
          <Space direction="vertical" size={32} style={{ width: '100%' }}>
            {/* Party Size */}
            <div>
              <Typography.Text style={{ 
                display: 'block', 
                marginBottom: 16, 
                color: colors.text,
                fontSize: 16,
                fontWeight: 500
              }}>
                <UserOutlined style={{ marginRight: 8 }} />
                Nombre de personnes
              </Typography.Text>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <Button
                    key={num}
                    onClick={() => setPartySize(num)}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 12,
                      fontSize: 18,
                      fontWeight: partySize === num ? 600 : 400,
                      background: partySize === num ? colors.primary : (isDark ? colors.backgroundWarm : '#FFFFFF'),
                      color: partySize === num ? '#1A1A1A' : colors.text,
                      border: partySize === num ? 'none' : `1px solid ${colors.border}`
                    }}
                  >
                    {num}
                  </Button>
                ))}
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <Typography.Text style={{ 
                display: 'block', 
                marginBottom: 16, 
                color: colors.text,
                fontSize: 16,
                fontWeight: 500
              }}>
                <CalendarOutlined style={{ marginRight: 8 }} />
                Date
              </Typography.Text>
              <div style={{ position: 'relative' }}>
                <div style={{ 
                  display: 'flex', 
                  gap: 10, 
                  overflowX: 'auto',
                  paddingBottom: 8,
                  paddingRight: 40,
                  scrollbarWidth: 'none'
                }}>
                  {dates.map(date => {
                    const d = formatDateLabel(date);
                    const isSelected = selectedDate?.toDateString() === date.toDateString();
                    const isToday = date.toDateString() === new Date().toDateString();
                    return (
                      <div
                        key={d.full}
                        onClick={() => {
                          setSelectedDate(date);
                          setSelectedTimeSlot(null);
                          setSelectedTable(null);
                          // Auto-scroll to time slots section
                          setTimeout(() => {
                            timeSlotsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }, 100);
                        }}
                        style={{
                          minWidth: 70,
                          padding: '12px 8px',
                          borderRadius: 14,
                          textAlign: 'center',
                          cursor: 'pointer',
                          background: isSelected ? colors.primary : (isDark ? colors.backgroundWarm : '#FFFFFF'),
                          border: isSelected ? 'none' : `1px solid ${colors.border}`,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <Typography.Text style={{ 
                          display: 'block', 
                          fontSize: 12, 
                          color: isSelected ? '#1A1A1A' : colors.textSecondary 
                        }}>
                          {isToday ? "Auj." : d.day}
                        </Typography.Text>
                        <Typography.Text style={{ 
                          display: 'block', 
                          fontSize: 22, 
                          fontWeight: 600,
                          color: isSelected ? '#1A1A1A' : colors.text
                        }}>
                          {d.date}
                        </Typography.Text>
                        <Typography.Text style={{ 
                          display: 'block', 
                          fontSize: 12, 
                          color: isSelected ? '#1A1A1A' : colors.textSecondary 
                        }}>
                          {d.month}
                        </Typography.Text>
                      </div>
                    );
                  })}
                </div>
                {/* Scroll indicator */}
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 8,
                  width: 60,
                  background: `linear-gradient(to right, transparent, ${isDark ? colors.background : '#FFFFFF'} 70%)`,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: 8
                }}>
                  <ArrowRightOutlined style={{ 
                    color: colors.textSecondary,
                    fontSize: 14,
                    opacity: 0.7
                  }} />
                </div>
              </div>
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div ref={timeSlotsRef}>
                <Typography.Text style={{ 
                  display: 'block', 
                  marginBottom: 16, 
                  color: colors.text,
                  fontSize: 16,
                  fontWeight: 500
                }}>
                  <ClockCircleOutlined style={{ marginRight: 8 }} />
                  Créneau horaire
                </Typography.Text>

                {/* Lunch slots */}
                {availableSlots.lunchSlots.length > 0 && (
                  <>
                    <Typography.Text style={{ 
                      display: 'block', 
                      marginBottom: 12, 
                      color: colors.textSecondary,
                      fontSize: 13
                    }}>
                      Déjeuner
                    </Typography.Text>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: availableSlots.dinnerSlots.length > 0 ? 20 : 0 }}>
                      {availableSlots.lunchSlots.map(slot => {
                        const isSelected = selectedTimeSlot === slot;
                        return (
                          <Button
                            key={slot}
                            onClick={() => {
                              setSelectedTimeSlot(slot);
                              setSelectedTable(null);
                            }}
                            style={{
                              height: 44,
                              paddingInline: 20,
                              borderRadius: 10,
                              fontWeight: isSelected ? 600 : 400,
                              background: isSelected ? colors.primary : (isDark ? colors.backgroundWarm : '#FFFFFF'),
                              color: isSelected ? '#1A1A1A' : colors.text,
                              border: isSelected ? 'none' : `1px solid ${colors.border}`
                            }}
                          >
                            {slot}
                          </Button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Dinner slots */}
                {availableSlots.dinnerSlots.length > 0 && (
                  <>
                    <Typography.Text style={{ 
                      display: 'block', 
                      marginBottom: 12, 
                      color: colors.textSecondary,
                      fontSize: 13
                    }}>
                      Dîner
                    </Typography.Text>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      {availableSlots.dinnerSlots.map(slot => {
                        const isSelected = selectedTimeSlot === slot;
                        return (
                          <Button
                            key={slot}
                            onClick={() => {
                              setSelectedTimeSlot(slot);
                              setSelectedTable(null);
                            }}
                            style={{
                              height: 44,
                              paddingInline: 20,
                              borderRadius: 10,
                              fontWeight: isSelected ? 600 : 400,
                              background: isSelected ? colors.primary : (isDark ? colors.backgroundWarm : '#FFFFFF'),
                              color: isSelected ? '#1A1A1A' : colors.text,
                              border: isSelected ? 'none' : `1px solid ${colors.border}`
                            }}
                          >
                            {slot}
                          </Button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* No slots available */}
                {availableSlots.lunchSlots.length === 0 && availableSlots.dinnerSlots.length === 0 && (
                  <Typography.Text style={{ 
                    color: colors.textSecondary,
                    fontStyle: 'italic'
                  }}>
                    Plus de créneaux disponibles pour aujourd'hui. Veuillez sélectionner une autre date.
                  </Typography.Text>
                )}
              </div>
            )}
          </Space>
        )}

        {/* Step 1: Table Selection */}
        {currentStep === 1 && (
          <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <div style={{
              padding: 20,
              background: isDark ? colors.backgroundWarm : colors.background,
              borderRadius: 14
            }}>
              <Space size={16}>
                <CalendarOutlined style={{ color: colors.primary }} />
                <Typography.Text style={{ color: colors.text }}>
                  {selectedDate && formatDateFull(selectedDate)} à {selectedTimeSlot}
                </Typography.Text>
                <Typography.Text style={{ color: colors.textSecondary }}>·</Typography.Text>
                <Typography.Text style={{ color: colors.text }}>
                  {partySize} personne{partySize > 1 ? 's' : ''}
                </Typography.Text>
                <Button 
                  type="text" 
                  size="small" 
                  icon={<EditOutlined />}
                  onClick={() => setCurrentStep(0)}
                  style={{ color: colors.primary }}
                >
                  Modifier
                </Button>
              </Space>
            </div>

            <Typography.Text style={{ 
              display: 'block', 
              color: colors.text,
              fontSize: 16,
              fontWeight: 500
            }}>
              <TableOutlined style={{ marginRight: 8 }} />
              Tables disponibles
            </Typography.Text>

            {tablesQ.isLoading ? (
              <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                Recherche des tables disponibles...
              </div>
            ) : tablesQ.data?.length === 0 ? (
              <Alert
                type="warning"
                message="Aucune table disponible"
                description="Il n'y a pas de table disponible pour ce créneau avec cette capacité. Essayez un autre horaire ou réduisez le nombre de personnes."
                style={{ borderRadius: 12 }}
              />
            ) : (
              <div style={{ display: 'grid', gap: 12, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
                {tablesQ.data?.map(table => {
                  const isSelected = selectedTable?._id === table._id;
                  return (
                    <div
                      key={table._id}
                      onClick={() => setSelectedTable(table)}
                      style={{
                        padding: 20,
                        borderRadius: 14,
                        cursor: 'pointer',
                        background: isSelected ? colors.primary : (isDark ? colors.backgroundWarm : '#FFFFFF'),
                        border: isSelected ? 'none' : `1px solid ${colors.border}`,
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Typography.Text style={{
                        display: 'block',
                        fontSize: 18,
                        fontWeight: 600,
                        color: isSelected ? '#1A1A1A' : colors.text,
                        marginBottom: 4
                      }}>
                        {table.name}
                      </Typography.Text>
                      <Typography.Text style={{
                        color: isSelected ? 'rgba(0,0,0,0.6)' : colors.textSecondary
                      }}>
                        {table.capacity} places
                      </Typography.Text>
                    </div>
                  );
                })}
              </div>
            )}
          </Space>
        )}

        {/* Step 2: Contact Details */}
        {currentStep === 2 && (
          <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <div style={{
              padding: 20,
              background: isDark ? colors.backgroundWarm : colors.background,
              borderRadius: 14
            }}>
              <Space size={16} wrap>
                <Typography.Text style={{ color: colors.text }}>
                  {selectedDate && formatDateFull(selectedDate)} à {selectedTimeSlot}
                </Typography.Text>
                <Typography.Text style={{ color: colors.textSecondary }}>·</Typography.Text>
                <Typography.Text style={{ color: colors.text }}>
                  {selectedTable?.name}
                </Typography.Text>
                <Typography.Text style={{ color: colors.textSecondary }}>·</Typography.Text>
                <Typography.Text style={{ color: colors.text }}>
                  {partySize} pers.
                </Typography.Text>
              </Space>
            </div>

            <div>
              <Typography.Text style={{ 
                display: 'block', 
                marginBottom: 8, 
                color: colors.text,
                fontSize: 14
              }}>
                Nom de la réservation *
              </Typography.Text>
              <Input
                prefix={<UserOutlined style={{ color: colors.textLight }} />}
                placeholder="Votre nom"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                size="large"
                style={{ borderRadius: 12, height: 52 }}
              />
            </div>

            <div>
              <Typography.Text style={{ 
                display: 'block', 
                marginBottom: 8, 
                color: colors.text,
                fontSize: 14
              }}>
                Téléphone *
              </Typography.Text>
              <Input
                prefix={<PhoneOutlined style={{ color: colors.textLight }} />}
                placeholder="06 12 34 56 78"
                value={customerPhone}
                onChange={e => setCustomerPhone(e.target.value)}
                size="large"
                style={{ borderRadius: 12, height: 52 }}
              />
            </div>

            {reservationMutation.error && (
              <Alert
                type="error"
                message={String((reservationMutation.error as any)?.response?.data?.message || 'Erreur lors de la réservation')}
                style={{ borderRadius: 12 }}
              />
            )}
          </Space>
        )}

        {/* Navigation Buttons */}
        <div style={{ 
          marginTop: 48, 
          display: 'flex', 
          gap: 12,
          justifyContent: currentStep === 0 ? 'flex-end' : 'space-between'
        }}>
          {currentStep > 0 && (
            <Button
              size="large"
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              style={{
                height: 52,
                paddingInline: 24,
                borderRadius: 12,
                background: isDark ? colors.backgroundWarm : '#FFFFFF',
                borderColor: colors.border,
                color: colors.text
              }}
            >
              Retour
            </Button>
          )}
          
          <Button
            size="large"
            type="primary"
            onClick={handleNext}
            loading={reservationMutation.isPending}
            disabled={
              (currentStep === 0 && !canProceedStep0) ||
              (currentStep === 1 && !canProceedStep1) ||
              (currentStep === 2 && !canProceedStep2)
            }
            style={{
              height: 52,
              paddingInline: 32,
              borderRadius: 12,
              fontWeight: 600,
              background: isDark ? colors.primary : colors.text,
              color: isDark ? '#1A1A1A' : '#FFFFFF',
              border: 'none'
            }}
          >
            {currentStep === 2 ? 'Confirmer la réservation' : 'Continuer'}
            {currentStep < 2 && <ArrowRightOutlined style={{ marginLeft: 8 }} />}
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        padding: isMobile ? '32px 20px' : '48px 40px',
        background: isDark ? colors.backgroundWarm : colors.background,
        borderTop: `1px solid ${colors.border}`
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <Typography.Text style={{ color: colors.textSecondary, fontSize: 14 }}>
            © {new Date().getFullYear()} Aura — L'excellence au bout des doigts
          </Typography.Text>
        </div>
      </footer>

      {/* Steps styles for dark mode */}
      <style>{`
        .ant-steps-item-title {
          color: ${colors.text} !important;
        }
        .ant-steps-item-wait .ant-steps-item-title {
          color: ${colors.textSecondary} !important;
        }
        .ant-steps-item-wait .ant-steps-item-icon {
          background: ${isDark ? colors.backgroundWarm : '#FFFFFF'} !important;
          border-color: ${colors.border} !important;
        }
        .ant-steps-item-wait .ant-steps-item-icon .ant-steps-icon {
          color: ${colors.textSecondary} !important;
        }
        .ant-steps-item-process .ant-steps-item-icon {
          background: ${colors.primary} !important;
          border-color: ${colors.primary} !important;
        }
        .ant-steps-item-finish .ant-steps-item-icon {
          background: ${isDark ? colors.backgroundWarm : '#FFFFFF'} !important;
          border-color: ${colors.primary} !important;
        }
        .ant-steps-item-finish .ant-steps-item-icon .ant-steps-icon {
          color: ${colors.primary} !important;
        }
        .ant-steps-item-tail::after {
          background: ${colors.border} !important;
        }
        .ant-steps-item-finish .ant-steps-item-tail::after {
          background: ${colors.primary} !important;
        }
        /* Form input placeholders - always dark for white background inputs */
        .ant-input::placeholder {
          color: rgba(0, 0, 0, 0.4) !important;
        }
        .ant-input-affix-wrapper .ant-input::placeholder {
          color: rgba(0, 0, 0, 0.4) !important;
        }
      `}</style>
    </div>
  );
}
