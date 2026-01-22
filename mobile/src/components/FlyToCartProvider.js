/**
 * @file FlyToCartContext.jsx
 * @description Context and provider handling the "fly to cart" animation
 * in the Smart Café application. This animation visually indicates that
 * a product has been added to the cart by flying an icon toward the cart button.
 * @module context/FlyToCartContext
 */
import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Portal, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const FlyToCartContext = createContext(null);

// Position par défaut (sera mise à jour dynamiquement par le HeaderCartButton)
const DEFAULT_CART_POSITION = { x: 0, y: 0 };

/**
 * FlyToCartProvider component.
 *
 * Wraps the application and provides the ability to trigger
 * a "fly to cart" animation when a product is added to the cart.
 *
 * @function FlyToCartProvider
 * @param {Object} props - Component props.
 * @param {React.ReactNode} props.children - Child components wrapped by the provider.
 *
 * @returns {JSX.Element} Context provider with animation overlay support.
 *
 * @example
 * <FlyToCartProvider>
 *   <App />
 * </FlyToCartProvider>
 */
export function FlyToCartProvider({ children }) {
  const theme = useTheme();
  const [flyingItems, setFlyingItems] = useState([]);
  const cartPosition = useRef(DEFAULT_CART_POSITION);
  const idCounter = useRef(0);

  const setCartTargetPosition = useCallback((position) => {
    cartPosition.current = position;
  }, []);

  const fly = useCallback((startPosition) => {
    const id = ++idCounter.current;
    const animValue = new Animated.Value(0);
    const targetPosition = cartPosition.current;

    /** Ajouter l'élément volant */
    setFlyingItems((prev) => [
      ...prev,
      { id, startPosition, targetPosition, animValue }
    ]);

    /** Lancer l'animation */
    Animated.timing(animValue, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true
    }).start(() => {
      /** Supprimer l'élément après l'animation */
      setFlyingItems((prev) => prev.filter((item) => item.id !== id));
    });
  }, []);

  return (
    <FlyToCartContext.Provider value={{ fly, setCartTargetPosition }}>
      {children}
      <Portal>
        {flyingItems.map((item) => {
          const translateX = item.animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [item.startPosition.x, item.targetPosition.x]
          });
          const translateY = item.animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [item.startPosition.y, item.targetPosition.y]
          });
          const scale = item.animValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [1, 1.3, 0.4]
          });
          const opacity = item.animValue.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [1, 1, 0]
          });
          return (
            <Animated.View
              key={item.id}
              style={[
                styles.flyingItem,
                {
                  transform: [
                    { translateX },
                    { translateY },
                    { scale }
                  ],
                  opacity,
                  backgroundColor: theme.colors.primary
                }
              ]}
            >
              <MaterialCommunityIcons
                name="cart"
                size={18}
                color={theme.colors.onPrimary}
              />
            </Animated.View>
          );
        })}
      </Portal>
    </FlyToCartContext.Provider>
  );
}

/**
 * Custom hook to access the FlyToCart context.
 *
 * Ensures that the hook is used within a FlyToCartProvider.
 *
 * @function useFlyToCart
 * @returns {{ fly: Function }} Context value containing the fly function.
 *
 * @throws {Error} If used outside of FlyToCartProvider.
 *
 * @example
 * const { fly } = useFlyToCart();
 * fly({ x: 100, y: 300 });
 */
export function useFlyToCart() {
  const ctx = useContext(FlyToCartContext);
  if (!ctx) throw new Error('useFlyToCart must be used within FlyToCartProvider');
  return ctx;
}

/**
 * Styles for flying cart animation elements.
 */
const styles = StyleSheet.create({
  flyingItem: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  }
});
