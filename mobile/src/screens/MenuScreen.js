/**
 * @file MenuScreen.js
 * @description Premium menu screen for Aura mobile application.
 * Displays product categories and items with an elegant, restaurant-style interface
 * inspired by the web version for a consistent premium experience.
 */
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  View
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { API_URL, fetchCategories, fetchProducts } from '../api/client';
import { CoffeeLoader, EmptyState, formatPrice } from '../components';
import { useFlyToCart } from '../components/FlyToCartProvider';
import { useStore } from '../utils/store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ═══════════════════════════════════════════════════════════════
//  ANIMATED PRODUCT CARD COMPONENT
// ═══════════════════════════════════════════════════════════════

function ProductCard({ product, onAdd, onRemove, isInCart, cartQty }) {
  const theme = useTheme();
  const { fly } = useFlyToCart();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const buttonRef = useRef(null);
  
  const disabled = !product.isAvailable;
  const hasImage = product.imageUrl && product.imageUrl.trim() !== '';
  const imageUri = hasImage ? `${API_URL}${product.imageUrl}` : null;
  const description = (product.description || '').trim();

  const handleAdd = useCallback(() => {
    if (disabled) return;
    
    // Fly to cart animation
    if (buttonRef.current) {
      buttonRef.current.measureInWindow((x, y, width, height) => {
        fly({ x: x + width / 2 - 18, y: y + height / 2 - 18 });
      });
    }

    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true })
    ]).start();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd?.(product);
  }, [disabled, onAdd, product, fly, scaleAnim]);

  const handleRemove = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRemove?.(product);
  }, [onRemove, product]);

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        opacity: disabled ? 0.5 : 1,
        marginBottom: 16
      }}
    >
      <Pressable
        onPress={!isInCart ? handleAdd : undefined}
        disabled={disabled || isInCart}
        style={({ pressed }) => ({
          flexDirection: 'row',
          padding: 16,
          backgroundColor: isInCart 
            ? theme.colors.primaryContainer 
            : theme.colors.surface,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: isInCart ? theme.colors.primary : theme.colors.outlineVariant,
          gap: 16,
          opacity: pressed && !isInCart ? 0.95 : 1
        })}
      >
        {/* Image */}
        <View
          style={{
            width: 100,
            height: 100,
            borderRadius: 16,
            backgroundColor: theme.colors.surfaceVariant,
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={{ width: 100, height: 100 }}
              resizeMode="cover"
            />
          ) : (
            <MaterialCommunityIcons
              name="coffee"
              size={32}
              color={theme.colors.outline}
            />
          )}
          
          {/* Unavailable overlay */}
          {disabled && (
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <MaterialCommunityIcons name="close-circle" size={24} color="#FFF" />
              <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '700', marginTop: 4 }}>
                Indisponible
              </Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={{ flex: 1, justifyContent: 'space-between' }}>
          <View>
            <Text
              style={{
                fontSize: 17,
                fontWeight: '600',
                color: theme.colors.onSurface,
                marginBottom: 6,
                letterSpacing: 0.1
              }}
              numberOfLines={1}
            >
              {product.name}
            </Text>
            
            {description ? (
              <Text
                style={{
                  fontSize: 13,
                  color: theme.colors.onSurfaceVariant,
                  lineHeight: 18
                }}
                numberOfLines={2}
              >
                {description}
              </Text>
            ) : null}
          </View>

          {/* Price and Action buttons */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 12
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: '300',
                color: theme.colors.onSurface
              }}
            >
              {formatPrice(product.priceCents)}
            </Text>

            <View ref={buttonRef} collapsable={false}>
              {isInCart ? (
                // Quantity controls
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: theme.colors.surface,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: theme.colors.outlineVariant,
                    overflow: 'hidden'
                  }}
                >
                  <Pressable
                    onPress={handleRemove}
                    style={({ pressed }) => ({
                      width: 36,
                      height: 36,
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: pressed ? theme.colors.surfaceVariant : 'transparent'
                    })}
                  >
                    <MaterialCommunityIcons
                      name={cartQty === 1 ? 'trash-can-outline' : 'minus'}
                      size={18}
                      color={cartQty === 1 ? theme.colors.error : theme.colors.onSurface}
                    />
                  </Pressable>
                  
                  <View
                    style={{
                      minWidth: 32,
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: theme.colors.onSurface
                      }}
                    >
                      {cartQty}
                    </Text>
                  </View>
                  
                  <Pressable
                    onPress={handleAdd}
                    style={({ pressed }) => ({
                      width: 36,
                      height: 36,
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: pressed ? theme.colors.surfaceVariant : 'transparent'
                    })}
                  >
                    <MaterialCommunityIcons
                      name="plus"
                      size={18}
                      color={theme.colors.onSurface}
                    />
                  </Pressable>
                </View>
              ) : (
                // Add button
                <Pressable
                  onPress={handleAdd}
                  disabled={disabled}
                  style={({ pressed }) => ({
                    paddingVertical: 10,
                    paddingHorizontal: 18,
                    borderRadius: 10,
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: theme.colors.onSurface,
                    opacity: pressed ? 0.7 : 1
                  })}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '500',
                      color: theme.colors.onSurface
                    }}
                  >
                    Ajouter
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CATEGORY TAB COMPONENT
// ═══════════════════════════════════════════════════════════════

function CategoryTab({ category, isSelected, onPress }) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 12,
        paddingHorizontal: 4,
        marginRight: 24,
        borderBottomWidth: 2,
        borderBottomColor: isSelected ? theme.colors.onSurface : 'transparent'
      }}
    >
      <Text
        style={{
          fontSize: 15,
          fontWeight: isSelected ? '600' : '400',
          color: isSelected ? theme.colors.onSurface : theme.colors.onSurfaceVariant
        }}
      >
        {category.name}
      </Text>
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════════
//  FLOATING CART BUTTON
// ═══════════════════════════════════════════════════════════════

function FloatingCartButton({ count, total, onPress, onLayout }) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const buttonRef = useRef(null);

  useEffect(() => {
    if (count > 0) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.05, duration: 100, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 3 })
      ]).start();
    }
  }, [count, scaleAnim]);

  // Report position for fly-to-cart animation
  useEffect(() => {
    if (buttonRef.current && count > 0) {
      setTimeout(() => {
        buttonRef.current?.measureInWindow((x, y, width, height) => {
          onLayout?.({ x: x + width / 2, y: y + height / 2 });
        });
      }, 100);
    }
  }, [count, onLayout]);

  if (count === 0) return null;

  return (
    <Animated.View
      ref={buttonRef}
      style={{
        position: 'absolute',
        bottom: 16,
        left: 20,
        right: 20,
        transform: [{ scale: scaleAnim }]
      }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: theme.colors.primary,
          paddingVertical: 16,
          paddingHorizontal: 20,
          borderRadius: 16,
          shadowColor: theme.colors.primary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.35,
          shadowRadius: 16,
          elevation: 8,
          opacity: pressed ? 0.95 : 1
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: theme.colors.onPrimary,
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <Text style={{ 
              color: theme.colors.primary, 
              fontWeight: '700', 
              fontSize: 14 
            }}>
              {count}
            </Text>
          </View>
          <Text style={{ 
            color: theme.colors.onPrimary, 
            fontWeight: '600', 
            fontSize: 16 
          }}>
            Voir le panier
          </Text>
        </View>
        
        <Text style={{ 
          color: theme.colors.onPrimary, 
          fontWeight: '300', 
          fontSize: 18 
        }}>
          {formatPrice(total)}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  SCROLL HINT INDICATOR (simple chevron, no shadow)
// ═══════════════════════════════════════════════════════════════

function ScrollHintIndicator({ show }) {
  const theme = useTheme();
  
  if (!show) return null;
  
  return (
    <View
      style={{
        position: 'absolute',
        right: 8,
        top: 0,
        bottom: 0,
        justifyContent: 'center'
      }}
      pointerEvents="none"
    >
      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={theme.colors.onSurfaceVariant}
        style={{ opacity: 0.5 }}
      />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function MenuScreen({ navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { tableName, addToCart, removeFromCart, decrement, cart, itemsCount, totalCents } = useStore();
  const { setCartTargetPosition } = useFlyToCart();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { height: screenHeight, width: screenWidth } = Dimensions.get('window');
  
  // Set default cart position at bottom center (for first item animation)
  useEffect(() => {
    setCartTargetPosition({ 
      x: screenWidth / 2, 
      y: screenHeight - 60 - insets.bottom 
    });
  }, [screenWidth, screenHeight, insets.bottom, setCartTargetPosition]);

  const [cats, setCats] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showScrollHint, setShowScrollHint] = useState(true);

  // Load data
  const load = async () => {
    setError(null);
    const [c, p] = await Promise.all([fetchCategories(), fetchProducts()]);
    setCats(c);
    setProducts(p);
    // Auto-select first category
    if (c.length > 0 && !selectedCatId) {
      setSelectedCatId(c[0]._id);
    }
    // Show scroll hint if more than 4 categories
    setShowScrollHint(c.length > 4);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await load();
      } catch (e) {
        setError(e);
      } finally {
        setLoading(false);
        // Entry animation
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true
        }).start();
      }
    })();
  }, []);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await load();
    } catch (e) {
      setError(e);
    } finally {
      setRefreshing(false);
    }
  };

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (!selectedCatId) return products;
    return products.filter(p => String(p.categoryId) === String(selectedCatId));
  }, [products, selectedCatId]);

  // Get cart quantity for a product
  const getCartQty = useCallback((productId) => {
    const item = cart.find(c => c.product._id === productId);
    return item?.qty || 0;
  }, [cart]);

  // Check if product is in cart
  const isInCart = useCallback((productId) => {
    return cart.some(c => c.product._id === productId);
  }, [cart]);

  const selectedCategory = useMemo(
    () => cats.find(c => c._id === selectedCatId),
    [cats, selectedCatId]
  );

  const add = async (product) => {
    addToCart(product);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch { }
  };

  const remove = async (product, qty) => {
    // If qty is 1, remove completely; otherwise decrement
    if (qty <= 1) {
      removeFromCart(product._id);
    } else {
      decrement(product._id);
    }
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch { }
  };

  // Handle scroll to hide hint
  const onCategoriesScroll = useCallback((event) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    // Hide hint if scrolled near the end
    if (contentOffset.x > 20 || contentSize.width <= layoutMeasurement.width + 20) {
      setShowScrollHint(false);
    }
  }, []);

  // Update cart target position for fly animation
  const handleCartLayout = useCallback((position) => {
    setCartTargetPosition(position);
  }, [setCartTargetPosition]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
        <CoffeeLoader message="Chargement de la carte..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
        <EmptyState
          title="Impossible de charger le menu"
          description={`Vérifie ta connexion.\nURL: ${API_URL}`}
          actionLabel="Réessayer"
          onAction={onRefresh}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      
      {/* Header with gradient - compact layout */}
      <LinearGradient
        colors={[theme.colors.primaryContainer, theme.colors.background]}
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 8
        }}
      >
        <Animated.View 
          style={{ 
            opacity: fadeAnim,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Text
            style={{
              fontSize: 26,
              fontWeight: '300',
              color: theme.colors.onSurface
            }}
          >
            Notre carte
          </Text>
          
          {/* Table badge - right of title */}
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
        </Animated.View>
      </LinearGradient>

      {/* Categories Navigation */}
      <View
        style={{
          backgroundColor: theme.colors.background,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.outlineVariant
        }}
      >
        <View style={{ position: 'relative' }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingRight: 40 }}
            onScroll={onCategoriesScroll}
            scrollEventThrottle={16}
          >
            {cats.map((cat) => (
              <CategoryTab
                key={cat._id}
                category={cat}
                isSelected={selectedCatId === cat._id}
                onPress={() => {
                  setSelectedCatId(cat._id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              />
            ))}
          </ScrollView>
          
          {/* Scroll hint indicator */}
          <ScrollHintIndicator show={showScrollHint && cats.length > 4} />
        </View>
      </View>

      {/* Products List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={{ 
          padding: 20, 
          paddingBottom: itemsCount > 0 ? 100 : 24 
        }}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        renderItem={({ item }) => {
          const qty = getCartQty(item._id);
          return (
            <ProductCard
              product={item}
              onAdd={add}
              onRemove={(product) => remove(product, qty)}
              isInCart={isInCart(item._id)}
              cartQty={qty}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title="Aucun produit"
            description="Cette catégorie est vide pour le moment."
          />
        }
      />

      {/* Floating Cart Button */}
      <FloatingCartButton
        count={itemsCount}
        total={totalCents}
        onPress={() => navigation.navigate('Cart')}
        onLayout={handleCartLayout}
      />
    </View>
  );
}
