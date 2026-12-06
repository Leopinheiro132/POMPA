import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Fuel, Droplets, Wrench, Trash2, CircleDot, Link2 } from 'lucide-react-native';
import { PressableScale } from './PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../../constants/theme';
import { EXPENSE_TYPE_LABELS } from '../../constants/types';
import { formatCurrency, formatNumber } from '../../utils/calculations';

const TYPE_ICONS = {
  gas: Fuel,
  oil: Droplets,
  oil_filter: Droplets,
  tire_rear: Wrench,
  tire_front: Wrench,
  brakes: CircleDot,
  chain: Link2,
  eventual: Wrench,
  other: Wrench,
};

export function ExpenseCard({ item, onDelete }) {
  const Icon = TYPE_ICONS[item.type] || TYPE_ICONS.other;

  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Icon size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.description} numberOfLines={1}>
            {item.description}
          </Text>
          <Text style={[styles.cost, TABULAR_NUMS]}>
            {formatCurrency(item.totalCost)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.metaDate, TABULAR_NUMS]}>
            {item.date} · {formatNumber(item.odometerKm, 0)} km
          </Text>
          <Text style={styles.typeMeta}>
            {EXPENSE_TYPE_LABELS[item.type] || item.type}
          </Text>
        </View>

        {item.type === 'gas' && (item.calculatedKmPerLiter || item.litersFuel || item.kmSinceLastRefill) ? (
          <View style={styles.gasMetricsRow}>
            {item.litersFuel ? (
              <Text style={[styles.gasSubText, TABULAR_NUMS]}>
                {formatNumber(item.litersFuel, 1)} L
              </Text>
            ) : null}
            {item.kmSinceLastRefill ? (
              <Text style={[styles.gasSubText, TABULAR_NUMS]}>
                Trip {formatNumber(item.kmSinceLastRefill, 0)} km
              </Text>
            ) : null}
            {item.calculatedKmPerLiter ? (
              <Text style={[styles.kmlMetric, TABULAR_NUMS]}>
                {formatNumber(item.calculatedKmPerLiter, 1)} km/L
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {onDelete ? (
        <PressableScale
          onPress={() => onDelete(item.id, item.description)}
          hitSlop={10}
          accessibilityLabel={`Excluir ${item.description}`}
          style={styles.deleteBtn}
        >
          <Trash2 size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textMuted} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  description: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    flex: 1,
  },
  cost: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  metaDate: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  typeMeta: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  gasMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  gasSubText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  kmlMetric: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.xs,
    borderRadius: BORDER_RADIUS.xs,
  },
});
