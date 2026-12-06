import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING } from '../../constants/theme';

export function Card({ children, style, variant = 'default' }) {
  return (
    <View
      style={[
        styles.card,
        variant === 'accent' && styles.cardAccent,
        variant === 'danger' && styles.cardDanger,
        variant === 'success' && styles.cardSuccess,
        variant === 'recessed' && styles.cardRecessed,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardAccent: {
    borderColor: COLORS.accentBorder,
  },
  cardDanger: {
    borderColor: 'rgba(217, 83, 79, 0.35)',
  },
  cardSuccess: {
    borderColor: 'rgba(63, 168, 118, 0.35)',
  },
  cardRecessed: {
    backgroundColor: COLORS.bgInput,
    borderColor: COLORS.borderSubtle,
  },
});
