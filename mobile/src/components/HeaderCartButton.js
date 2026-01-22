import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFlyToCart } from './FlyToCartProvider';

/**
 * Bouton commande pour le header avec badge de compteur et label.
 * Enregistre sa position pour l'animation fly-to-cart.
 */
export default function HeaderCartButton({ count = 0, onPress }) {
  const theme = useTheme();
  const { setCartTargetPosition } = useFlyToCart();
  const buttonRef = useRef(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(count);

  // Enregistrer la position du bouton pour l'animation
  useEffect(() => {
    const timer = setTimeout(() => {
      if (buttonRef.current) {
        buttonRef.current.measureInWindow((x, y, width, height) => {
          setCartTargetPosition({
            x: x + width / 2 - 18,
            y: y + height / 2 - 18
          });
        });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [setCartTargetPosition]);

  // Animation bounce quand le compteur augmente
  useEffect(() => {
    if (count > prevCount.current) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.15, duration: 100, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 150, friction: 5 })
      ]).start();
    }
    prevCount.current = count;
  }, [count, scaleAnim]);

  const hasItems = count > 0;

  return (
    <Pressable
      ref={buttonRef}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        height: 40,
        paddingLeft: hasItems ? 12 : 14,
        paddingRight: hasItems ? 14 : 14,
        borderRadius: 20,
        backgroundColor: pressed 
          ? hasItems ? theme.colors.primaryContainer : theme.colors.surfaceVariant
          : hasItems 
            ? theme.colors.primary
            : theme.colors.surfaceVariant,
        marginRight: 4,
        gap: 6,
        // Ombre subtile quand il y a des articles
        ...(hasItems && {
          shadowColor: theme.colors.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 4,
          elevation: 3
        })
      })}
    >
      <Animated.View 
        style={{ 
          transform: [{ scale: scaleAnim }],
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6
        }}
      >
        <MaterialCommunityIcons
          name="cart"
          size={20}
          color={hasItems ? theme.colors.onPrimary : theme.colors.onSurfaceVariant}
        />
        
        {/* Label avec compteur */}
        <Text
          style={{
            color: hasItems ? theme.colors.onPrimary : theme.colors.onSurfaceVariant,
            fontSize: 14,
            fontWeight: '700'
          }}
        >
          {hasItems ? `Commande (${count > 99 ? '99+' : count})` : 'Commande'}
        </Text>
      </Animated.View>
    </Pressable>
  );
}
