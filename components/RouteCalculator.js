import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Fuel } from 'lucide-react-native';
import { Input } from './ui/Input';
import { Card } from './ui/Card';
import { COLORS, SPACING, FONT_SIZE, ICON, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';

const DAYS = [
  { key: 'monKm', label: 'Segunda' },
  { key: 'tueKm', label: 'Terça' },
  { key: 'wedKm', label: 'Quarta' },
  { key: 'thuKm', label: 'Quinta' },
  { key: 'friKm', label: 'Sexta' },
  { key: 'satKm', label: 'Sábado' },
  { key: 'sunKm', label: 'Domingo' },
];

export function RouteCalculator({ config, breakdown, onChangeRoutes }) {
  if (!config || !breakdown) return null;

  return (
    <Card>
      <Text style={styles.title}>Rotas da semana</Text>
      <Text style={styles.subtitle}>Quilometragem média percorrida por dia</Text>

      <View style={styles.daysGrid}>
        {DAYS.map((day) => (
          <View key={day.key} style={styles.dayItem}>
            <Input
              label={day.label}
              value={String(config.routes[day.key] || 0)}
              onChangeText={(v) => {
                const num = parseFloat(v) || 0;
                onChangeRoutes({ [day.key]: num });
              }}
              keyboardType="numeric"
              suffix="km"
            />
          </View>
        ))}
        <View style={styles.dayItem}>
          <Input
            label="Extra semanal"
            value={String(config.routes.extraWeeklyKm || 0)}
            onChangeText={(v) => {
              const num = parseFloat(v) || 0;
              onChangeRoutes({ extraWeeklyKm: num });
            }}
            keyboardType="numeric"
            suffix="km"
          />
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Semanal</Text>
          <Text style={[styles.summaryValue, TABULAR_NUMS]}>
            {formatNumber(breakdown.weeklyKm, 0)} km
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Mensal</Text>
          <Text style={[styles.summaryValue, TABULAR_NUMS]}>
            {formatNumber(breakdown.monthlyKm, 0)} km
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Anual</Text>
          <Text style={[styles.summaryValue, TABULAR_NUMS]}>
            {formatNumber(breakdown.annualKm, 0)} km
          </Text>
        </View>
      </View>

      <View style={styles.fuelSummary}>
        <Fuel size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textMuted} />
        <Text style={[styles.fuelText, TABULAR_NUMS]}>
          {formatNumber(breakdown.weeklyFuelLiters, 1)} L/sem · {formatCurrency(breakdown.weeklyFuelCost)}/sem
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.lg,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  dayItem: {
    width: '48.6%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    marginTop: 2,
  },
  fuelSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  fuelText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
});
