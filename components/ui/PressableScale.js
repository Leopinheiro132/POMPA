import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { MOTION } from '../../constants/theme';

/**
 * Feedback tátil físico em 120ms com scale(0.97) na UI thread via transição CSS do Reanimated.
 * Respeita prefers-reduced-motion e mantém área mínima de toque confortável.
 */
export function PressableScale({
  onPress,
  disabled = false,
  children,
  style,
  hitSlop = 8,
  pressRetentionOffset = 16,
  accessibilityLabel,
  accessibilityRole = 'button',
}) {
  const [pressed, setPressed] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => !disabled && setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={hitSlop}
      pressRetentionOffset={pressRetentionOffset}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      style={disabled ? styles.disabled : undefined}
    >
      <Animated.View
        style={[
          styles.base,
          !reducedMotion && styles.animated,
          pressed && (reducedMotion ? styles.pressedReduced : styles.pressed),
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    transform: [{ scale: 1 }],
    opacity: 1,
  },
  animated: {
    transitionProperty: 'transform, opacity',
    transitionDuration: `${MOTION.pressDurationMs}ms`,
    transitionTimingFunction: MOTION.easeOutCss,
  },
  pressed: {
    transform: [{ scale: MOTION.pressScale }],
    opacity: 0.92,
  },
  pressedReduced: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.45,
  },
});
