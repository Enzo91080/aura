/**
 * @file Skeleton.js
 * @description Skeleton loading components for the Smart Café application.
 * Provides placeholder UI elements with pulsing animations to indicate loading states.
 * @module components/Skeleton
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from 'react-native-paper';

/**
 * SkeletonBlock is a placeholder component that simulates loading content.
 *
 * It displays a rectangular block with a pulsing animation, often used in
 * loading screens to indicate where content will appear.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {string|number} [props.width='100%'] - Width of the skeleton block.
 * @param {number} [props.height=14] - Height of the skeleton block.
 * @param {number} [props.radius=10] - Border radius of the block.
 * @param {import('react-native').StyleProp<import('react-native').ViewStyle>} [props.style] - Additional styles to apply to the block.
 * @returns {JSX.Element} Animated skeleton placeholder.
 *
 * @example
 * <SkeletonBlock width={120} height={20} radius={8} style={{ marginBottom: 10 }} />
 */
export function SkeletonBlock({ width = '100%', height = 14, radius = 10, style }) {
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.6, duration: 750, useNativeDriver: true })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  const bg = useMemo(() => theme.colors.surfaceVariant, [theme.colors.surfaceVariant]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: bg,
          opacity
        },
        style
      ]}
    />
  );
}

/**
 * MenuSkeleton displays a set of SkeletonBlock components representing
 * the loading state of a menu screen.
 *
 * It arranges several skeleton blocks in rows and columns to simulate
 * the layout of menu items and buttons while data is being fetched.
 *
 * @component
 * @returns {JSX.Element} Skeleton placeholders for a menu screen.
 *
 * @example
 * <MenuSkeleton />
 */
export function MenuSkeleton() {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
      <SkeletonBlock height={44} radius={14} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SkeletonBlock width={88} height={32} radius={999} />
        <SkeletonBlock width={110} height={32} radius={999} />
        <SkeletonBlock width={96} height={32} radius={999} />
      </View>

      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={{ padding: 14, borderRadius: 18 }}>
          <SkeletonBlock height={18} width="70%" />
          <SkeletonBlock height={14} width="90%" style={{ marginTop: 8 }} />
          <SkeletonBlock height={14} width="60%" style={{ marginTop: 6 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <SkeletonBlock height={16} width={72} />
            <SkeletonBlock height={36} width={96} radius={12} />
          </View>
        </View>
      ))}
    </View>
  );
}
