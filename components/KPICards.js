import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';

export function KPICards({ config, breakdown }) {
  if (!config || !breakdown) return null;

  const kpis = [
    {
      label: 'Gasto mensal',
      value: formatCurrency(breakdown.totalMonthlyCost),
      subtitle: `${formatNumber(breakdown.monthlyKm, 0)} km/mês`,
      highlight: true,
    },
    {
      label: 'Combustível',
      value: formatCurrency(breakdown.monthlyFuelCost),
      subtitle: `${formatNumber(breakdown.weeklyFuelLiters, 1)} L/semana`,
      highlight: false,
    },
    {
      label: 'Tanque cheio (12 L)',
      value: formatCurrency(12 * config.fuelPrice),
      subtitle: `~${formatNumber(12 * config.fuelEfficiency, 0)} km autonomia`,
      highlight: false,
    },
    {
      label: 'Gasto anual',
      value: formatCurrency(breakdown.totalAnnualCost),
      subtitle: `${formatNumber(breakdown.annualKm, 0)} km/ano`,
      highlight: false,
    },
  ];

  return (
    <View style={styles.grid}>
      {kpis.map((kpi) => (
        <View key={kpi.label} style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>{kpi.label}</Text>
          <Text
            style={[
              styles.kpiValue,
              TABULAR_NUMS,
              kpi.highlight && { color: COLORS.accent },
            ]}
          >
            {kpi.value}
          </Text>
          <Text style={[styles.kpiSubtitle, TABULAR_NUMS]}>{kpi.subtitle}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  kpiCard: {
    width: '48.8%',
    padding: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
    marginBottom: SPACING.xs,
  },
  kpiValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xl,
    fontWeight: '500',
    marginBottom: 2,
  },
  kpiSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
});
