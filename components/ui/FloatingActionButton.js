import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { PressableScale } from './PressableScale';
import { COLORS, SHADOWS, BORDER_RADIUS, SPACING, FONT_SIZE, ICON } from '../../constants/theme';

export function FloatingActionButton({
  onPress,
  label,
  icon = <Plus size={ICON.size} strokeWidth={1.75} color={COLORS.textDark} />,
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { bottom: Math.max(insets.bottom, SPACING.md) + SPACING.sm }]} pointerEvents="box-none">
      <PressableScale
        onPress={onPress}
        hitSlop={6}
        style={[styles.fab, label ? styles.fabExtended : styles.fabCircular]}
      >
        <View style={styles.contentRow}>
          {icon}
          {label ? <Text style={styles.fabLabel}>{label}</Text> : null}
        </View>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    right: SPACING.lg,
    zIndex: 999,
  },
  fab: {
    backgroundColor: COLORS.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    ...SHADOWS.floating,
  },
  fabCircular: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
  },
  fabExtended: {
    minHeight: 44,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  fabLabel: {
    color: COLORS.textDark,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
});
