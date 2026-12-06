import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/theme';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export function FilterChips({ options, selected, onSelect }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
    >
      {options.map((option) => {
        const isSelected = selected === option.value;
        return (
          <PressableScale
            key={option.value}
            onPress={() => onSelect(option.value)}
            hitSlop={4}
            style={[styles.chip, isSelected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

export function SegmentedControl({ options, selected, onSelect }) {
  const [layouts, setLayouts] = useState({});
  const reducedMotion = useReducedMotion();
  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);

  useEffect(() => {
    const activeLayout = layouts[selected];
    if (!activeLayout) return;
    if (reducedMotion || indicatorW.get() === 0) {
      indicatorX.set(activeLayout.x);
      indicatorW.set(activeLayout.width);
    } else {
      indicatorX.set(withTiming(activeLayout.x, { duration: 220, easing: EASE_IN_OUT }));
      indicatorW.set(withTiming(activeLayout.width, { duration: 220, easing: EASE_IN_OUT }));
    }
  }, [selected, layouts, reducedMotion, indicatorX, indicatorW]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.get() }],
    width: indicatorW.get(),
    opacity: indicatorW.get() > 0 ? 1 : 0,
  }));

  return (
    <View style={styles.segmentedContainer}>
      <Animated.View style={[styles.segmentIndicator, pillStyle]} pointerEvents="none" />
      {options.map((option) => {
        const isSelected = selected === option.value;
        return (
          <View
            key={option.value}
            style={styles.segmentSlot}
            onLayout={(e) => {
              const { x, width } = e.nativeEvent.layout;
              setLayouts((prev) => {
                if (prev[option.value]?.x === x && prev[option.value]?.width === width) {
                  return prev;
                }
                return { ...prev, [option.value]: { x, width } };
              });
            }}
          >
            <PressableScale
              onPress={() => onSelect(option.value)}
              hitSlop={2}
              style={styles.segmentBtn}
            >
              <Text style={[styles.segmentText, isSelected && styles.segmentTextSelected]}>
                {option.label}
              </Text>
            </PressableScale>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginBottom: SPACING.md,
    flexGrow: 0,
  },
  scrollContent: {
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.bgElevated,
    borderColor: COLORS.accentBorder,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  chipTextSelected: {
    color: COLORS.accent,
    fontWeight: '500',
  },

  segmentedContainer: {
    flexDirection: 'row',
    position: 'relative',
    backgroundColor: COLORS.bgInput,
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  segmentIndicator: {
    position: 'absolute',
    top: SPACING.xs,
    bottom: SPACING.xs,
    left: 0,
    backgroundColor: COLORS.bgElevated,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  segmentSlot: {
    flex: 1,
  },
  segmentBtn: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  segmentText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  segmentTextSelected: {
    color: COLORS.textPrimary,
  },
});
