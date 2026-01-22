/**
 * @file ProductCard.jsx
 * @description Product card component for the Smart Café application.
 * Displays product information (image, name, description, price, availability)
 * and allows users to add the product to the cart with visual feedback.
 * @module components/ProductCard
 */
import React, { useMemo, useRef } from 'react';
import { Animated, Image, Pressable, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatPrice } from './Price';
import { useFlyToCart } from './FlyToCartProvider';
import { API_URL } from '../api/client';

const IMAGE_SIZE = 100;
const CTA_SIZE = 44;

/**
 * ProductCard component.
 *
 * Displays a single product with its image, description, price and availability.
 * Allows adding the product to the cart and triggers a "fly to cart" animation
 * to provide immediate visual feedback.
 *
 * @function ProductCard
 * @param {Object} props - Component props.
 * @param {Object} props.product - Product data to display.
 * @param {string} props.product.name - Product name.
 * @param {string} [props.product.description] - Product description.
 * @param {string} [props.product.imageUrl] - Relative URL of the product image.
 * @param {number} props.product.priceCents - Product price in cents.
 * @param {boolean} props.product.isAvailable - Availability status of the product.
 * @param {Function} [props.onAdd] - Callback triggered when the product is added to the cart.
 *
 * @returns {JSX.Element} Product card component.
 *
 * @example
 * <ProductCard
 *   product={product}
 *   onAdd={(p) => addToCart(p)}
 * />
 */
export default function ProductCard({ product, onAdd }) {
  const theme = useTheme();
  const { fly } = useFlyToCart();
  const disabled = !product.isAvailable;
  const scale = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const buttonRef = useRef(null);

  const description = useMemo(() => (product.description || '').trim(), [product.description]);
  const hasImage = product.imageUrl && product.imageUrl.trim() !== '';
  const imageUri = hasImage ? `${API_URL}${product.imageUrl}` : null;

  const press = async () => {
    if (disabled) return;

    if (buttonRef.current) {
      buttonRef.current.measureInWindow((x, y, width, height) => {
        fly({ x: x + width / 2 - 18, y: y + height / 2 - 18 });
      });
    }
    
    // Animation du bouton
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 150, useNativeDriver: true })
    ]).start();
    
    // Animation de la carte
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.98, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 150, useNativeDriver: true })
    ]).start();
    
    onAdd?.(product);
  };

  return (
    <Animated.View style={{ transform: [{ scale }], opacity: disabled ? 0.55 : 1 }}>
      <Card
        style={{
          borderRadius: 20,
          marginBottom: 14,
          elevation: 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          backgroundColor: theme.colors.surface
        }}
        mode="elevated"
      >
        <View style={{ flexDirection: 'row', padding: 16 }}>
          {/* Image à gauche */}
          <View
            style={{
              width: IMAGE_SIZE,
              height: IMAGE_SIZE,
              borderRadius: 16,
              backgroundColor: theme.colors.surfaceVariant,
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden'
            }}
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={{ width: IMAGE_SIZE, height: IMAGE_SIZE }}
                resizeMode="cover"
              />
            ) : (
              <MaterialCommunityIcons
                name="coffee"
                size={36}
                color={theme.colors.outline}
              />
            )}

            {/* Badge indisponible */}
            {disabled && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(0,0,0,0.55)',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <MaterialCommunityIcons name="close-circle" size={24} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700', marginTop: 2 }}>
                  Indisponible
                </Text>
              </View>
            )}
          </View>

          {/* Contenu à droite */}
          <View style={{ flex: 1, marginLeft: 16, justifyContent: 'space-between', paddingVertical: 2 }}>
            {/* Nom du produit */}
            <Text
              style={{ 
                fontWeight: '700', 
                color: theme.colors.onSurface, 
                fontSize: 16,
                letterSpacing: 0.1
              }}
              numberOfLines={1}
            >
              {product.name}
            </Text>
            
            {/* Description / Ingrédients */}
            {description ? (
              <Text
                style={{ 
                  color: theme.colors.onSurfaceVariant, 
                  fontSize: 13, 
                  marginTop: 4, 
                  lineHeight: 18,
                  opacity: 0.85
                }}
                numberOfLines={2}
              >
              {description}
            </Text>
            ) : (
              <View style={{ height: 18 }} />
            )}

            {/* Prix et bouton */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 10
              }}
            >
              <Text
                style={{
                  fontWeight: '800',
                  fontSize: 18,
                  color: theme.colors.primary,
                  letterSpacing: 0.2
                }}
              >
                {formatPrice(product.priceCents)}
              </Text>
              
              {/* Bouton CTA circulaire */}
              <View ref={buttonRef} collapsable={false}>
                <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                  <Pressable
                    onPress={press}
                    disabled={disabled}
                    style={({ pressed }) => ({
                      width: CTA_SIZE,
                      height: CTA_SIZE,
                      borderRadius: CTA_SIZE / 2,
                      backgroundColor: disabled 
                        ? theme.colors.surfaceVariant 
                        : pressed 
                          ? theme.colors.primaryContainer 
                          : theme.colors.primary,
                      justifyContent: 'center',
                      alignItems: 'center',
                      shadowColor: theme.colors.primary,
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: disabled ? 0 : 0.25,
                      shadowRadius: 6,
                      elevation: disabled ? 0 : 4
                    })}
                  >
                    <MaterialCommunityIcons
                      name="plus"
                      size={24}
                      color={disabled ? theme.colors.outline : theme.colors.onPrimary}
                    />
                  </Pressable>
                </Animated.View>
              </View>
            </View>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}
