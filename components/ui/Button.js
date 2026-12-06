import React from 'react';
import { Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { PressableScale } from './PressableScale';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZE } from '../../constants/theme';

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
}) {
  const variantStyles = {
    primary: {
      bg: COLORS.textPrimary,
      text: COLORS.textDark,
      borderColor: COLORS.textPrimary,
    },
    accent: {
      bg: COLORS.accent,
      text: COLORS.textDark,
      borderColor: COLORS.accent,
    },
    secondary: {
      bg: COLORS.bgElevated,
      text: COLORS.textPrimary,
      borderColor: COLORS.border,
    },
    danger: {
      bg: COLORS.redBg,
      text: COLORS.danger,
      borderColor: 'rgba(217, 83, 79, 0.35)',
    },
    success: {
      bg: COLORS.secondaryBg,
      text: COLORS.success,
      borderColor: 'rgba(63, 168, 118, 0.35)',
    },
    ghost: {
      bg: 'transparent',
      text: COLORS.textSecondary,
      borderColor: 'transparent',
    },
    outline: {
      bg: 'transparent',
      text: COLORS.textPrimary,
      borderColor: COLORS.borderStrong,
    },
  };

  const sizeStyles = {
    sm: { minHeight: 36, paddingVertical: SPACING.xs, paddingHorizontal: SPACING.md, fontSize: FONT_SIZE.sm },
    md: { minHeight: 44, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, fontSize: FONT_SIZE.md },
    lg: { minHeight: 48, paddingVertical: SPACING.md, paddingHorizontal: SPACING.xl, fontSize: FONT_SIZE.md },
  };

  const vs = variantStyles[variant] || variantStyles.primary;
  const ss = sizeStyles[size] || sizeStyles.md;

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      hitSlop={4}
      style={[
        styles.button,
        {
          backgroundColor: vs.bg,
          borderColor: vs.borderColor,
          minHeight: ss.minHeight,
          paddingVertical: ss.paddingVertical,
          paddingHorizontal: ss.paddingHorizontal,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={vs.text} size="small" />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.iconSlot}>{icon}</View> : null}
          <Text style={[styles.text, { color: vs.text, fontSize: ss.fontSize }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSlot: {
    marginRight: SPACING.sm,
  },
  text: {
    fontWeight: '500',
  },
});
