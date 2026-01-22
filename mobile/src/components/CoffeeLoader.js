/**
 * @file CoffeeLoader.jsx
 * @description Animated loading indicator for the Smart Café application.
 * Displays a coffee cup with animated steam to provide a branded and pleasant
 * loading experience while asynchronous operations are in progress.
 * @module components/CoffeeLoader
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * CoffeeLoader component.
 *
 * This component displays an animated coffee cup with steam effects
 * to visually indicate a loading state. It is designed to reinforce
 * the Smart Café identity while providing clear user feedback.
 *
 * @function CoffeeLoader
 * @param {Object} props - Component props.
 * @param {string} [props.message='Chargement...'] - Message displayed below the loader.
 *
 * @returns {JSX.Element} Animated loading component.
 *
 * @example
 * <CoffeeLoader message="Préparation de votre commande..." />
 */
export default function CoffeeLoader({ message = 'Chargement...' }) {
  const theme = useTheme();
  const steamAnim1 = useRef(new Animated.Value(0)).current;
  const steamAnim2 = useRef(new Animated.Value(0)).current;
  const steamAnim3 = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    /**Animation de la tasse (léger pulse)*/
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();

    /**Animation de la vapeur (3 lignes avec délais différents)*/
    const createSteamAnimation = (anim, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true
          })
        ])
      );
    };

    createSteamAnimation(steamAnim1, 0).start();
    createSteamAnimation(steamAnim2, 400).start();
    createSteamAnimation(steamAnim3, 800).start();
  }, []);

  /**Render a single steam line animation.*/
  const renderSteam = (anim, offsetX) => {
    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -20]
    });
    const opacity = anim.interpolate({
      inputRange: [0, 0.3, 0.7, 1],
      outputRange: [0, 0.8, 0.6, 0]
    });

    return (
      <Animated.View
        style={{
          position: 'absolute',
          top: -8,
          left: 28 + offsetX,
          transform: [{ translateY }],
          opacity
        }}
      >
        <Text style={{ fontSize: 16, color: theme.colors.outline }}>~</Text>
      </Animated.View>
    );
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
      <View style={{ position: 'relative' }}>
        {/* Vapeur */}
        {renderSteam(steamAnim1, -8)}
        {renderSteam(steamAnim2, 0)}
        {renderSteam(steamAnim3, 8)}

        {/* Tasse */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <MaterialCommunityIcons
            name="coffee"
            size={72}
            color={theme.colors.primary}
          />
        </Animated.View>
      </View>

      <Text
        style={{
          marginTop: 20,
          color: theme.colors.onSurfaceVariant,
          fontSize: 15,
          fontWeight: '500'
        }}
      >
        {message}
      </Text>
    </View>
  );
}
