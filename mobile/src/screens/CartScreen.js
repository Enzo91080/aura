/**
 * @file CartScreen.js
 * @description Premium shopping cart screen for Aura mobile application.
 * Modern, elegant design allowing users to review their selection,
 * adjust quantities, and submit their order.
 */
import React, { useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  TextInput,
  View
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';

import { API_URL, createOrder } from '../api/client';
import { CoffeeLoader, EmptyState, formatPrice } from '../components';
import { useStore } from '../utils/store';

function toItemsPayload(cart) {
  return cart.map((x) => ({ productId: x.product._id, qty: x.qty }));
}

// ═══════════════════════════════════════════════════════════════
//  CART ITEM COMPONENT
// ═══════════════════════════════════════════════════════════════

function CartItem({ item, onIncrement, onDecrement, onRemove }) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const hasImage = item.product.imageUrl && item.product.imageUrl.trim() !== '';
  const imageUri = hasImage ? `${API_URL}${item.product.imageUrl}` : null;

  const handleRemove = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true
    }).start(() => {
      onRemove?.(item.product._id);
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        opacity: scaleAnim,
        marginBottom: 16
      }}
    >
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: 20,
          padding: 16,
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant
        }}
      >
        <View style={{ flexDirection: 'row', gap: 14 }}>
          {/* Product image */}
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 14,
              backgroundColor: theme.colors.surfaceVariant,
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden'
            }}
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={{ width: 72, height: 72 }}
                resizeMode="cover"
              />
            ) : (
              <MaterialCommunityIcons
                name="coffee"
                size={28}
                color={theme.colors.outline}
              />
            )}
          </View>

          {/* Product details */}
          <View style={{ flex: 1, justifyContent: 'space-between' }}>
            <View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: theme.colors.onSurface,
                  marginBottom: 4
                }}
                numberOfLines={1}
              >
                {item.product.name}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: theme.colors.onSurfaceVariant
                }}
              >
                {formatPrice(item.product.priceCents)} / unité
              </Text>
            </View>

            {/* Price total */}
            <Text
              style={{
                fontSize: 18,
                fontWeight: '300',
                color: theme.colors.onSurface
              }}
            >
              {formatPrice(item.product.priceCents * item.qty)}
            </Text>
          </View>
        </View>

        {/* Actions row */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 14,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: theme.colors.outlineVariant
          }}
        >
          {/* Quantity controls */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.colors.surfaceVariant,
              borderRadius: 10,
              overflow: 'hidden'
            }}
          >
            <Pressable
              onPress={() => {
                onDecrement?.(item.product._id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: pressed ? theme.colors.surface : 'transparent'
              })}
            >
              <MaterialCommunityIcons
                name="minus"
                size={18}
                color={theme.colors.onSurface}
              />
            </Pressable>

            <View style={{ minWidth: 40, alignItems: 'center' }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: theme.colors.onSurface
                }}
              >
                {item.qty}
              </Text>
            </View>

            <Pressable
              onPress={() => {
                onIncrement?.(item.product._id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: pressed ? theme.colors.surface : 'transparent'
              })}
            >
              <MaterialCommunityIcons
                name="plus"
                size={18}
                color={theme.colors.onSurface}
              />
            </Pressable>
          </View>

          {/* Remove button */}
          <Pressable
            onPress={handleRemove}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 8,
              opacity: pressed ? 0.6 : 1
            })}
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={18}
              color={theme.colors.error}
            />
            <Text style={{ fontSize: 14, color: theme.colors.error }}>
              Retirer
            </Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function CartScreen({ navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { 
    tableId, 
    tableName, 
    cart, 
    removeFromCart, 
    increment, 
    decrement, 
    totalCents, 
    itemsCount, 
    clearCart, 
    setLastOrderId,
    addOrderToHistory,
    setTable
  } = useStore();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const grandTotal = totalCents;

  const submit = async () => {
    if (cart.length === 0) return;
    if (!tableId) {
      setError('Aucune table sélectionnée.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const order = await createOrder({ 
        tableId, 
        items: toItemsPayload(cart),
        note: note.trim() || undefined
      });
      
      // Save order to history
      const orderSummary = {
        _id: order._id,
        tableName: order.tableName || tableName,
        totalCents: grandTotal,
        itemsCount,
        status: order.status || 'NEW',
        createdAt: order.createdAt || new Date().toISOString()
      };
      await addOrderToHistory(orderSummary);
      await setLastOrderId(order._id);
      
      // Clear cart and reset table
      clearCart();
      setTable(null);
      
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch { }
      
      // Reset Order stack to Table screen, then navigate to Tracking tab
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Table' }]
        })
      );
      
      // Navigate to Tracking tab with orders tab selected
      setTimeout(() => {
        navigation.getParent()?.navigate('TrackingTab', { 
          tab: 'orders',
          orderId: data._id
        });
      }, 50);
    } catch (e) {
      setError(e?.message || 'Erreur lors de la commande.');
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch { }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
        <CoffeeLoader message="Envoi de la commande..." />
      </View>
    );
  }

  if (cart.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
        
        {/* Header */}
        <LinearGradient
          colors={[theme.colors.primaryContainer, theme.colors.background]}
          style={{
            paddingTop: insets.top + 8,
            paddingHorizontal: 20,
            paddingBottom: 16
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: theme.colors.surface,
                justifyContent: 'center',
                alignItems: 'center',
                opacity: pressed ? 0.7 : 1
              })}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={22}
                color={theme.colors.onSurface}
              />
            </Pressable>
            <Text
              style={{
                fontSize: 26,
                fontWeight: '300',
                color: theme.colors.onSurface
              }}
            >
              Ma commande
            </Text>
          </View>
        </LinearGradient>

        <EmptyState
          title="Votre sélection est vide"
          description="Parcourez le menu et composez votre commande."
          actionLabel="Découvrir le menu"
          onAction={() => navigation.navigate('Menu')}
        />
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
          paddingBottom: 12
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: theme.colors.surface,
                justifyContent: 'center',
                alignItems: 'center',
                opacity: pressed ? 0.7 : 1
              })}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={22}
                color={theme.colors.onSurface}
              />
            </Pressable>
            <Text
              style={{
                fontSize: 26,
                fontWeight: '300',
                color: theme.colors.onSurface
              }}
            >
              Ma commande
            </Text>
          </View>

          {/* Table badge */}
          {tableName && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: theme.colors.surface,
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: theme.colors.outlineVariant
              }}
            >
              <MaterialCommunityIcons
                name="table-furniture"
                size={14}
                color={theme.colors.primary}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: theme.colors.primary
                }}
              >
                {tableName}
              </Text>
            </View>
          )}
        </View>

        {/* Items count */}
        <Text
          style={{
            fontSize: 13,
            color: theme.colors.onSurfaceVariant,
            marginTop: 8,
            marginLeft: 52
          }}
        >
          {itemsCount} article{itemsCount > 1 ? 's' : ''}
        </Text>
      </LinearGradient>

      {/* Cart items - scrollable */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {cart.map((item) => (
          <CartItem
            key={item.product._id}
            item={item}
            onIncrement={increment}
            onDecrement={decrement}
            onRemove={removeFromCart}
          />
        ))}

        {/* Note input */}
        <View style={{ marginTop: 8 }}>
          <Text
            style={{
              fontSize: 13,
              color: theme.colors.onSurfaceVariant,
              marginBottom: 8
            }}
          >
            Instructions particulières
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Allergies, préférences..."
            placeholderTextColor={theme.colors.outline}
            multiline
            numberOfLines={2}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.colors.outlineVariant,
              padding: 14,
              fontSize: 14,
              color: theme.colors.onSurface,
              minHeight: 60,
              textAlignVertical: 'top'
            }}
          />
        </View>
      </ScrollView>

      {/* Bottom summary - fixed */}
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.outlineVariant,
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 16
        }}
      >
        {/* Total row */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: theme.colors.onSurfaceVariant
            }}
          >
            Total
          </Text>
          <Text
            style={{
              fontSize: 32,
              fontWeight: '300',
              color: theme.colors.onSurface
            }}
          >
            {formatPrice(grandTotal)}
          </Text>
        </View>

        {/* Error message */}
        {!!error && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: theme.colors.errorContainer,
              padding: 12,
              borderRadius: 10,
              marginBottom: 16
            }}
          >
            <MaterialCommunityIcons
              name="alert-circle"
              size={20}
              color={theme.colors.error}
            />
            <Text style={{ flex: 1, color: theme.colors.error, fontSize: 14 }}>
              {error}
            </Text>
          </View>
        )}

        {/* Submit button */}
        <Pressable
          onPress={submit}
          disabled={loading || cart.length === 0 || !tableId}
          style={({ pressed }) => ({
            backgroundColor: !tableId ? theme.colors.surfaceVariant : theme.colors.primary,
            paddingVertical: 18,
            borderRadius: 14,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 10,
            opacity: pressed ? 0.9 : 1
          })}
        >
          <MaterialCommunityIcons
            name="check"
            size={22}
            color={!tableId ? theme.colors.outline : theme.colors.onPrimary}
          />
          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color: !tableId ? theme.colors.outline : theme.colors.onPrimary
            }}
          >
            Confirmer la commande
          </Text>
        </Pressable>

        {/* No table warning */}
        {!tableId && (
          <Text
            style={{
              fontSize: 12,
              color: theme.colors.onSurfaceVariant,
              textAlign: 'center',
              marginTop: 12
            }}
          >
            Veuillez d'abord sélectionner une table
          </Text>
        )}
      </View>
    </View>
  );
}
