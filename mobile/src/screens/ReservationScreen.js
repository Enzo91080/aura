/**
 * @file ReservationScreen.js
 * @description Premium reservation screen for Aura mobile app.
 * Allows customers to book a table by selecting date, time, party size.
 * Design aligned with the web version for consistency.
 */
import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Animated,
  Dimensions,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  StatusBar
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

// ═══════════════════════════════════════════════════════════════
//  ANIMATED BUTTON COMPONENT
// ═══════════════════════════════════════════════════════════════

function AnimatedButton({ children, onPress, style, isSelected, disabled }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 8
    }).start();
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  }, [onPress]);

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

import { Screen } from '../components';
import {
  fetchTimeSlots,
  fetchAvailableTables,
  createReservation
} from '../api/client';
import { useStore } from '../utils/store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ═══════════════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════════════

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

const formatDateLabel = (date) => {
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  return {
    day: days[date.getDay()],
    date: date.getDate(),
    month: months[date.getMonth()],
    full: date.toISOString().split('T')[0]
  };
};

const formatDateFull = (date) => {
  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  return date.toLocaleDateString('fr-FR', options);
};

// ═══════════════════════════════════════════════════════════════
//  STEP INDICATOR COMPONENT
// ═══════════════════════════════════════════════════════════════

function StepIndicator({ currentStep, theme }) {
  const steps = ['Date & Heure', 'Table', 'Coordonnées'];
  
  return (
    <View style={{ 
      flexDirection: 'row', 
      justifyContent: 'center', 
      alignItems: 'center',
      marginBottom: 32,
      paddingHorizontal: 20
    }}>
      {steps.map((label, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;
        
        return (
          <React.Fragment key={index}>
            <View style={{ alignItems: 'center' }}>
              <View style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: isActive || isCompleted 
                  ? theme.colors.primary 
                  : theme.colors.surfaceVariant,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 8
              }}>
                {isCompleted ? (
                  <MaterialCommunityIcons 
                    name="check" 
                    size={18} 
                    color={theme.colors.onPrimary} 
                  />
                ) : (
                  <Text style={{ 
                    color: isActive ? theme.colors.onPrimary : theme.colors.onSurfaceVariant,
                    fontWeight: '600',
                    fontSize: 14
                  }}>
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text style={{ 
                fontSize: 11, 
                color: isActive ? theme.colors.primary : theme.colors.onSurfaceVariant,
                fontWeight: isActive ? '600' : '400'
              }}>
                {label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View style={{
                flex: 1,
                height: 2,
                backgroundColor: isCompleted ? theme.colors.primary : theme.colors.outlineVariant,
                marginHorizontal: 8,
                marginBottom: 24
              }} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function ReservationScreen({ navigation }) {
  const theme = useTheme();
  const scrollRef = useRef(null);
  const timeSlotsRef = useRef(null);
  const headerOpacity = useRef(new Animated.Value(0)).current;

  // Import store for reservation tracking
  const { addReservationToHistory, setLastReservationId } = useStore();

  // Steps: 0 = Date & Time, 1 = Table, 2 = Details
  const [currentStep, setCurrentStep] = useState(0);
  
  // Form state
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [partySize, setPartySize] = useState(2);
  const [selectedTable, setSelectedTable] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  
  // API state
  const [timeSlots, setTimeSlots] = useState({ lunchSlots: [], dinnerSlots: [] });
  const [availableTables, setAvailableTables] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadingTables, setLoadingTables] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Success state
  const [reservationComplete, setReservationComplete] = useState(false);
  const [createdReservation, setCreatedReservation] = useState(null);

  const dates = useMemo(() => generateDates(), []);

  // Entry animation
  useEffect(() => {
    Animated.timing(headerOpacity, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true
    }).start();
  }, []);

  // Load time slots on mount
  useEffect(() => {
    loadTimeSlots();
  }, []);

  // Load available tables when date/time/party size changes
  useEffect(() => {
    if (selectedDate && selectedTimeSlot) {
      loadAvailableTables();
    }
  }, [selectedDate, selectedTimeSlot, partySize]);

  const loadTimeSlots = async () => {
    setLoadingSlots(true);
    try {
      const data = await fetchTimeSlots();
      setTimeSlots(data);
    } catch (e) {
      setError(e.message || 'Impossible de charger les créneaux');
    } finally {
      setLoadingSlots(false);
    }
  };

  const loadAvailableTables = async () => {
    setLoadingTables(true);
    setSelectedTable(null);
    try {
      const tables = await fetchAvailableTables(
        selectedDate.toISOString().split('T')[0],
        selectedTimeSlot,
        partySize
      );
      setAvailableTables(tables);
    } catch (e) {
      setError(e.message || 'Impossible de charger les tables');
    } finally {
      setLoadingTables(false);
    }
  };

  // Filter past time slots if today is selected
  const availableSlots = useMemo(() => {
    if (!timeSlots) return { lunchSlots: [], dinnerSlots: [] };
    
    const isToday = selectedDate?.toDateString() === new Date().toDateString();
    
    if (!isToday) {
      return {
        lunchSlots: timeSlots.lunchSlots || [],
        dinnerSlots: timeSlots.dinnerSlots || []
      };
    }

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    const filterPastSlots = (slots = []) => {
      return slots.filter(slot => {
        const [hour, minute] = slot.split(':').map(Number);
        return hour > currentHour || (hour === currentHour && minute > currentMinute);
      });
    };

    return {
      lunchSlots: filterPastSlots(timeSlots.lunchSlots),
      dinnerSlots: filterPastSlots(timeSlots.dinnerSlots)
    };
  }, [timeSlots, selectedDate]);

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTimeSlot || !selectedTable) return;

    setSubmitting(true);
    setError('');

    try {
      const reservation = await createReservation({
        tableId: selectedTable._id,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        date: selectedDate.toISOString().split('T')[0],
        timeSlot: selectedTimeSlot,
        partySize
      });
      
      // Save to local tracking store
      const reservationSummary = {
        _id: reservation._id || reservation.reservation?._id,
        date: selectedDate.toISOString().split('T')[0],
        time: selectedTimeSlot,
        partySize,
        tableName: selectedTable.name,
        customerName: customerName.trim(),
        status: 'CONFIRMED',
        createdAt: new Date().toISOString()
      };
      
      await addReservationToHistory(reservationSummary);
      await setLastReservationId(reservationSummary._id);
      
      setCreatedReservation(reservation);
      setReservationComplete(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      setError(e.message || 'Erreur lors de la réservation');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSubmitting(false);
    }
  };

  const canProceedStep0 = selectedDate && selectedTimeSlot;
  const canProceedStep1 = selectedTable;
  const canProceedStep2 = customerName.trim().length >= 2 && customerPhone.trim().length >= 8;

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (currentStep === 0 && canProceedStep0) {
      setCurrentStep(1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else if (currentStep === 1 && canProceedStep1) {
      setCurrentStep(2);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else if (currentStep === 2 && canProceedStep2) {
      handleSubmit();
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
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
    setError('');
  };

  // ═══════════════════════════════════════════════════════════════
  //  CONFIRMATION SCREEN
  // ═══════════════════════════════════════════════════════════════

  if (reservationComplete && createdReservation) {
    return (
      <Screen>
        <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: theme.colors.tertiary,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 24
          }}>
            <MaterialCommunityIcons name="check" size={48} color={theme.colors.onTertiary} />
          </View>

          <Text style={{
            fontSize: 28,
            fontWeight: '300',
            color: theme.colors.onSurface,
            textAlign: 'center',
            marginBottom: 8
          }}>
            Réservation confirmée
          </Text>
          
          <Text style={{
            fontSize: 16,
            color: theme.colors.onSurfaceVariant,
            textAlign: 'center',
            marginBottom: 32
          }}>
            Nous avons hâte de vous accueillir
          </Text>

          {/* Reservation details card */}
          <View style={{
            width: '100%',
            backgroundColor: theme.colors.surfaceVariant,
            borderRadius: 20,
            padding: 24,
            marginBottom: 32
          }}>
            <View style={{ gap: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>Date</Text>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {selectedDate && formatDateFull(selectedDate)}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>Heure</Text>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {selectedTimeSlot}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>Personnes</Text>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {partySize}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>Table</Text>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {selectedTable?.name}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>Nom</Text>
                <Text style={{ color: theme.colors.onSurface, fontWeight: '600' }}>
                  {customerName}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => {
              // Navigate to Suivi tab with reservations selected
              navigation.navigate('TrackingTab', { 
                tab: 'reservations',
                reservationId: createdReservation._id || createdReservation.reservation?._id
              });
            }}
            style={({ pressed }) => ({
              backgroundColor: theme.colors.primary,
              paddingVertical: 16,
              paddingHorizontal: 40,
              borderRadius: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }]
            })}
          >
            <MaterialCommunityIcons 
              name="calendar-check" 
              size={20} 
              color={theme.colors.onPrimary} 
            />
            <Text style={{ 
              color: theme.colors.onPrimary, 
              fontWeight: '600', 
              fontSize: 16 
            }}>
              Voir mes réservations
            </Text>
          </Pressable>

          <Pressable
            onPress={resetForm}
            style={({ pressed }) => ({
              marginTop: 12,
              paddingVertical: 14,
              opacity: pressed ? 0.7 : 1
            })}
          >
            <Text style={{ 
              color: theme.colors.onSurfaceVariant, 
              fontWeight: '500', 
              fontSize: 15,
              textAlign: 'center'
            }}>
              Nouvelle réservation
            </Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  //  MAIN RENDER
  // ═══════════════════════════════════════════════════════════════

  return (
    <Screen>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View style={{ opacity: headerOpacity }}>
            <LinearGradient
              colors={theme.dark 
                ? [theme.colors.primaryContainer, theme.colors.background]
                : [theme.colors.primaryContainer, theme.colors.background]
              }
              style={{
                paddingTop: 60,
                paddingBottom: 32,
                paddingHorizontal: 24
              }}
            >
              <Text style={{
                fontSize: 12,
                fontWeight: '600',
                letterSpacing: 2,
                textTransform: 'uppercase',
                color: theme.colors.primary,
                marginBottom: 8
              }}>
                Réservation
              </Text>
              <Text style={{
                fontSize: 32,
                fontWeight: '300',
                color: theme.colors.onSurface,
                lineHeight: 38
              }}>
                Réservez votre{'\n'}
                <Text style={{ fontWeight: '600' }}>table</Text>
              </Text>
            </LinearGradient>
          </Animated.View>

          {/* Step Indicator */}
          <StepIndicator currentStep={currentStep} theme={theme} />

          {/* Content */}
          <View style={{ paddingHorizontal: 20 }}>
            {/* Error message */}
            {error ? (
              <View style={{
                backgroundColor: theme.colors.errorContainer,
                padding: 16,
                borderRadius: 12,
                marginBottom: 20,
                flexDirection: 'row',
                alignItems: 'center'
              }}>
                <MaterialCommunityIcons 
                  name="alert-circle-outline" 
                  size={20} 
                  color={theme.colors.onErrorContainer} 
                  style={{ marginRight: 12 }}
                />
                <Text style={{ color: theme.colors.onErrorContainer, flex: 1 }}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Step 0: Date & Time Selection */}
            {currentStep === 0 && (
              <View style={{ gap: 32 }}>
                {/* Party Size */}
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                    <MaterialCommunityIcons 
                      name="account-group-outline" 
                      size={20} 
                      color={theme.colors.primary} 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{ 
                      fontSize: 16, 
                      fontWeight: '500', 
                      color: theme.colors.onSurface 
                    }}>
                      Nombre de personnes
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => {
                      const isSelected = partySize === num;
                      return (
                        <AnimatedButton
                          key={num}
                          onPress={() => setPartySize(num)}
                          isSelected={isSelected}
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: 14,
                            backgroundColor: isSelected 
                              ? theme.colors.primary 
                              : theme.colors.surface,
                            borderWidth: isSelected ? 0 : 1,
                            borderColor: theme.colors.outline,
                            justifyContent: 'center',
                            alignItems: 'center',
                            shadowColor: isSelected ? theme.colors.primary : '#000',
                            shadowOffset: { width: 0, height: isSelected ? 4 : 2 },
                            shadowOpacity: isSelected ? 0.3 : 0.08,
                            shadowRadius: isSelected ? 8 : 4,
                            elevation: isSelected ? 6 : 2
                          }}
                        >
                          <Text style={{
                            fontSize: 18,
                            fontWeight: isSelected ? '700' : '400',
                            color: isSelected ? theme.colors.onPrimary : theme.colors.onSurface
                          }}>
                            {num}
                          </Text>
                        </AnimatedButton>
                      );
                    })}
                  </View>
                </View>

                {/* Date Selection */}
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                    <MaterialCommunityIcons 
                      name="calendar-outline" 
                      size={20} 
                      color={theme.colors.primary} 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{ 
                      fontSize: 16, 
                      fontWeight: '500', 
                      color: theme.colors.onSurface 
                    }}>
                      Date
                    </Text>
                  </View>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: 20 }}
                  >
                    {dates.map(date => {
                      const d = formatDateLabel(date);
                      const isSelected = selectedDate?.toDateString() === date.toDateString();
                      const isToday = date.toDateString() === new Date().toDateString();
                      
                      return (
                        <View key={d.full} style={{ marginRight: 10 }}>
                          <AnimatedButton
                            onPress={() => {
                              setSelectedDate(date);
                              setSelectedTimeSlot(null);
                              setSelectedTable(null);
                              // Auto-scroll to time slots section
                              setTimeout(() => {
                                timeSlotsRef.current?.measureLayout(
                                  scrollRef.current,
                                  (x, y) => {
                                    scrollRef.current?.scrollTo({ y: y - 20, animated: true });
                                  },
                                  () => {}
                                );
                              }, 100);
                            }}
                            isSelected={isSelected}
                            style={{
                              width: 72,
                              paddingVertical: 14,
                              borderRadius: 16,
                              backgroundColor: isSelected 
                                ? theme.colors.primary 
                                : theme.colors.surface,
                              borderWidth: isSelected ? 0 : 1,
                              borderColor: theme.colors.outline,
                              alignItems: 'center',
                              shadowColor: isSelected ? theme.colors.primary : '#000',
                              shadowOffset: { width: 0, height: isSelected ? 4 : 2 },
                              shadowOpacity: isSelected ? 0.3 : 0.08,
                              shadowRadius: isSelected ? 8 : 4,
                              elevation: isSelected ? 6 : 2
                            }}
                          >
                            <Text style={{ 
                              fontSize: 12, 
                              color: isSelected ? theme.colors.onPrimary : theme.colors.onSurfaceVariant 
                            }}>
                              {isToday ? 'Auj.' : d.day}
                            </Text>
                            <Text style={{ 
                              fontSize: 24, 
                              fontWeight: '700',
                              color: isSelected ? theme.colors.onPrimary : theme.colors.onSurface,
                              marginVertical: 4
                            }}>
                              {d.date}
                            </Text>
                            <Text style={{ 
                              fontSize: 12, 
                              color: isSelected ? theme.colors.onPrimary : theme.colors.onSurfaceVariant 
                            }}>
                              {d.month}
                            </Text>
                          </AnimatedButton>
                        </View>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Time Slots */}
                {selectedDate && (
                  <View ref={timeSlotsRef} collapsable={false}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                      <MaterialCommunityIcons 
                        name="clock-outline" 
                        size={20} 
                        color={theme.colors.primary} 
                        style={{ marginRight: 8 }}
                      />
                      <Text style={{ 
                        fontSize: 16, 
                        fontWeight: '500', 
                        color: theme.colors.onSurface 
                      }}>
                        Créneau horaire
                      </Text>
                    </View>

                    {loadingSlots ? (
                      <ActivityIndicator color={theme.colors.primary} style={{ marginVertical: 20 }} />
                    ) : (
                      <>
                        {/* Lunch slots */}
                        {availableSlots.lunchSlots.length > 0 && (
                          <View style={{ marginBottom: 20 }}>
                            <Text style={{ 
                              fontSize: 13, 
                              color: theme.colors.onSurfaceVariant,
                              marginBottom: 12 
                            }}>
                              Déjeuner
                            </Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                              {availableSlots.lunchSlots.map(slot => {
                                const isSelected = selectedTimeSlot === slot;
                                return (
                                  <AnimatedButton
                                    key={slot}
                                    onPress={() => {
                                      setSelectedTimeSlot(slot);
                                      setSelectedTable(null);
                                    }}
                                    isSelected={isSelected}
                                    style={{
                                      paddingVertical: 12,
                                      paddingHorizontal: 20,
                                      borderRadius: 12,
                                      backgroundColor: isSelected 
                                        ? theme.colors.primary 
                                        : theme.colors.surface,
                                      borderWidth: isSelected ? 0 : 1,
                                      borderColor: theme.colors.outline,
                                      shadowColor: isSelected ? theme.colors.primary : '#000',
                                      shadowOffset: { width: 0, height: isSelected ? 3 : 1 },
                                      shadowOpacity: isSelected ? 0.25 : 0.06,
                                      shadowRadius: isSelected ? 6 : 3,
                                      elevation: isSelected ? 4 : 1
                                    }}
                                  >
                                    <Text style={{
                                      fontWeight: isSelected ? '600' : '400',
                                      color: isSelected ? theme.colors.onPrimary : theme.colors.onSurface
                                    }}>
                                      {slot}
                                    </Text>
                                  </AnimatedButton>
                                );
                              })}
                            </View>
                          </View>
                        )}

                        {/* Dinner slots */}
                        {availableSlots.dinnerSlots.length > 0 && (
                          <View>
                            <Text style={{ 
                              fontSize: 13, 
                              color: theme.colors.onSurfaceVariant,
                              marginBottom: 12 
                            }}>
                              Dîner
                            </Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                              {availableSlots.dinnerSlots.map(slot => {
                                const isSelected = selectedTimeSlot === slot;
                                return (
                                  <AnimatedButton
                                    key={slot}
                                    onPress={() => {
                                      setSelectedTimeSlot(slot);
                                      setSelectedTable(null);
                                    }}
                                    isSelected={isSelected}
                                    style={{
                                      paddingVertical: 12,
                                      paddingHorizontal: 20,
                                      borderRadius: 12,
                                      backgroundColor: isSelected 
                                        ? theme.colors.primary 
                                        : theme.colors.surface,
                                      borderWidth: isSelected ? 0 : 1,
                                      borderColor: theme.colors.outline,
                                      shadowColor: isSelected ? theme.colors.primary : '#000',
                                      shadowOffset: { width: 0, height: isSelected ? 3 : 1 },
                                      shadowOpacity: isSelected ? 0.25 : 0.06,
                                      shadowRadius: isSelected ? 6 : 3,
                                      elevation: isSelected ? 4 : 1
                                    }}
                                  >
                                    <Text style={{
                                      fontWeight: isSelected ? '600' : '400',
                                      color: isSelected ? theme.colors.onPrimary : theme.colors.onSurface
                                    }}>
                                      {slot}
                                    </Text>
                                  </AnimatedButton>
                                );
                              })}
                            </View>
                          </View>
                        )}

                        {/* No slots available */}
                        {availableSlots.lunchSlots.length === 0 && availableSlots.dinnerSlots.length === 0 && (
                          <Text style={{ 
                            color: theme.colors.onSurfaceVariant,
                            fontStyle: 'italic',
                            textAlign: 'center',
                            marginVertical: 20
                          }}>
                            Plus de créneaux disponibles pour cette date.
                          </Text>
                        )}
                      </>
                    )}
                  </View>
                )}
              </View>
            )}

            {/* Step 1: Table Selection */}
            {currentStep === 1 && (
              <View style={{ gap: 24 }}>
                {/* Summary card */}
                <View style={{
                  backgroundColor: theme.colors.surfaceVariant,
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8
                }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <MaterialCommunityIcons 
                      name="calendar" 
                      size={16} 
                      color={theme.colors.primary} 
                    />
                    <Text style={{ color: theme.colors.onSurface, fontSize: 14 }}>
                      {selectedDate && formatDateFull(selectedDate)} à {selectedTimeSlot}
                    </Text>
                  </View>
                  <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 14 }}>
                    {partySize} personne{partySize > 1 ? 's' : ''}
                  </Text>
                </View>

                {/* Table selection */}
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                    <MaterialCommunityIcons 
                      name="table-furniture" 
                      size={20} 
                      color={theme.colors.primary} 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{ 
                      fontSize: 16, 
                      fontWeight: '500', 
                      color: theme.colors.onSurface 
                    }}>
                      Tables disponibles
                    </Text>
                  </View>

                  {loadingTables ? (
                    <ActivityIndicator color={theme.colors.primary} style={{ marginVertical: 40 }} />
                  ) : availableTables.length === 0 ? (
                    <View style={{
                      backgroundColor: theme.colors.secondaryContainer,
                      padding: 20,
                      borderRadius: 16,
                      alignItems: 'center'
                    }}>
                      <MaterialCommunityIcons 
                        name="information-outline" 
                        size={32} 
                        color={theme.colors.onSecondaryContainer}
                        style={{ marginBottom: 12 }}
                      />
                      <Text style={{ 
                        color: theme.colors.onSecondaryContainer, 
                        textAlign: 'center',
                        lineHeight: 22
                      }}>
                        Aucune table disponible pour ce créneau.{'\n'}
                        Essayez un autre horaire.
                      </Text>
                    </View>
                  ) : (
                    <View style={{ gap: 12 }}>
                      {availableTables.map(table => {
                        const isSelected = selectedTable?._id === table._id;
                        return (
                          <AnimatedButton
                            key={table._id}
                            onPress={() => setSelectedTable(table)}
                            isSelected={isSelected}
                            style={{
                              backgroundColor: isSelected 
                                ? theme.colors.primary 
                                : theme.colors.surface,
                              borderWidth: isSelected ? 0 : 1,
                              borderColor: theme.colors.outline,
                              borderRadius: 16,
                              padding: 20,
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              shadowColor: isSelected ? theme.colors.primary : '#000',
                              shadowOffset: { width: 0, height: isSelected ? 4 : 2 },
                              shadowOpacity: isSelected ? 0.3 : 0.08,
                              shadowRadius: isSelected ? 10 : 4,
                              elevation: isSelected ? 6 : 2
                            }}
                          >
                            <View>
                              <Text style={{
                                fontSize: 18,
                                fontWeight: '600',
                                color: isSelected ? theme.colors.onPrimary : theme.colors.onSurface,
                                marginBottom: 4
                              }}>
                                {table.name}
                              </Text>
                              <Text style={{
                                color: isSelected 
                                  ? `${theme.colors.onPrimary}CC` 
                                  : theme.colors.onSurfaceVariant
                              }}>
                                {table.capacity} places
                              </Text>
                            </View>
                            {isSelected && (
                              <View style={{
                                width: 28,
                                height: 28,
                                borderRadius: 14,
                                backgroundColor: theme.colors.onPrimary,
                                justifyContent: 'center',
                                alignItems: 'center'
                              }}>
                                <MaterialCommunityIcons 
                                  name="check" 
                                  size={18} 
                                  color={theme.colors.primary} 
                                />
                              </View>
                            )}
                          </AnimatedButton>
                        );
                      })}
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Step 2: Contact Details */}
            {currentStep === 2 && (
              <View style={{ gap: 24 }}>
                {/* Summary card */}
                <View style={{
                  backgroundColor: theme.colors.surfaceVariant,
                  borderRadius: 16,
                  padding: 16
                }}>
                  <Text style={{ color: theme.colors.onSurface, fontSize: 14, lineHeight: 22 }}>
                    {selectedDate && formatDateFull(selectedDate)} à {selectedTimeSlot}
                    {' · '}
                    {selectedTable?.name}
                    {' · '}
                    {partySize} pers.
                  </Text>
                </View>

                {/* Name input */}
                <View>
                  <Text style={{ 
                    fontSize: 14, 
                    color: theme.colors.onSurface,
                    marginBottom: 8
                  }}>
                    Nom de la réservation *
                  </Text>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.outline,
                    borderRadius: 14,
                    paddingHorizontal: 16
                  }}>
                    <MaterialCommunityIcons 
                      name="account-outline" 
                      size={20} 
                      color={theme.colors.onSurfaceVariant}
                    />
                    <TextInput
                      value={customerName}
                      onChangeText={setCustomerName}
                      placeholder="Votre nom"
                      placeholderTextColor={theme.colors.onSurfaceVariant}
                      style={{
                        flex: 1,
                        paddingVertical: 16,
                        paddingHorizontal: 12,
                        fontSize: 16,
                        color: theme.colors.onSurface
                      }}
                    />
                  </View>
                </View>

                {/* Phone input */}
                <View>
                  <Text style={{ 
                    fontSize: 14, 
                    color: theme.colors.onSurface,
                    marginBottom: 8
                  }}>
                    Téléphone *
                  </Text>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.outline,
                    borderRadius: 14,
                    paddingHorizontal: 16
                  }}>
                    <MaterialCommunityIcons 
                      name="phone-outline" 
                      size={20} 
                      color={theme.colors.onSurfaceVariant}
                    />
                    <TextInput
                      value={customerPhone}
                      onChangeText={setCustomerPhone}
                      placeholder="06 12 34 56 78"
                      placeholderTextColor={theme.colors.onSurfaceVariant}
                      keyboardType="phone-pad"
                      style={{
                        flex: 1,
                        paddingVertical: 16,
                        paddingHorizontal: 12,
                        fontSize: 16,
                        color: theme.colors.onSurface
                      }}
                    />
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: theme.colors.background,
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 34,
          borderTopWidth: 1,
          borderTopColor: theme.colors.outlineVariant,
          flexDirection: 'row',
          gap: 12
        }}>
          {currentStep > 0 && (
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 16,
                borderRadius: 14,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.outline,
                opacity: pressed ? 0.8 : 1
              })}
            >
              <MaterialCommunityIcons 
                name="arrow-left" 
                size={20} 
                color={theme.colors.onSurface}
                style={{ marginRight: 8 }}
              />
              <Text style={{ 
                color: theme.colors.onSurface, 
                fontWeight: '600', 
                fontSize: 16 
              }}>
                Retour
              </Text>
            </Pressable>
          )}
          
          <Pressable
            onPress={handleNext}
            disabled={
              submitting ||
              (currentStep === 0 && !canProceedStep0) ||
              (currentStep === 1 && !canProceedStep1) ||
              (currentStep === 2 && !canProceedStep2)
            }
            style={({ pressed }) => ({
              flex: currentStep > 0 ? 1.5 : 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 16,
              borderRadius: 14,
              backgroundColor: (
                (currentStep === 0 && !canProceedStep0) ||
                (currentStep === 1 && !canProceedStep1) ||
                (currentStep === 2 && !canProceedStep2)
              ) ? theme.colors.surfaceVariant : theme.colors.primary,
              opacity: pressed ? 0.9 : 1
            })}
          >
            {submitting ? (
              <ActivityIndicator color={theme.colors.onPrimary} />
            ) : (
              <>
                <Text style={{ 
                  color: (
                    (currentStep === 0 && !canProceedStep0) ||
                    (currentStep === 1 && !canProceedStep1) ||
                    (currentStep === 2 && !canProceedStep2)
                  ) ? theme.colors.onSurfaceVariant : theme.colors.onPrimary,
                  fontWeight: '600', 
                  fontSize: 16 
                }}>
                  {currentStep === 2 ? 'Confirmer' : 'Continuer'}
                </Text>
                {currentStep < 2 && (
                  <MaterialCommunityIcons 
                    name="arrow-right" 
                    size={20} 
                    color={(
                      (currentStep === 0 && !canProceedStep0) ||
                      (currentStep === 1 && !canProceedStep1)
                    ) ? theme.colors.onSurfaceVariant : theme.colors.onPrimary}
                    style={{ marginLeft: 8 }}
                  />
                )}
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
