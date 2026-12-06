import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZE, TABULAR_NUMS } from '../../constants/theme';

export function ProgressBar({
  value,
  progress,
  maxValue = 100,
  color = COLORS.accent,
  label,
  showPercentage = true,
  height = 6,
  style,
}) {
  const raw = value !== undefined ? value : (progress !== undefined ? progress : 0);
  const safeMax = maxValue > 0 ? maxValue : 100;
  const percentage = Math.min(100, Math.max(0, (Number(raw) || 0) / safeMax * 100));

  const getStatusColor = () => {
    if (color !== 'auto') return color;
    if (percentage > 50) return COLORS.success;
    if (percentage > 20) return COLORS.accent;
    return COLORS.danger;
  };

  const activeColor = getStatusColor();

  return (
    <View style={[styles.container, style]}>
      {(label || showPercentage) && (
        <View style={styles.labelRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {showPercentage ? (
            <Text style={[styles.percentage, TABULAR_NUMS, { color: activeColor }]}>
              {percentage.toFixed(0)}%
            </Text>
          ) : null}
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: activeColor,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.sm,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  percentage: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  track: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: BORDER_RADIUS.xs,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: BORDER_RADIUS.xs,
  },
});
