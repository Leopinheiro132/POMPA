import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui/Card';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency } from '../utils/calculations';

export function RidingStyleSimulatorCard({ config, breakdown }) {
  if (!config || !breakdown) return null;

  const fuelPrice = config.fuelPrice || 6.85;
  const monthlyKm = breakdown.monthlyKm || 0;
  const annualKm = breakdown.annualKm || 0;

  const ecoKml = 32;
  const sportKml = 24;

  const ecoMonthlyCost = (monthlyKm / ecoKml) * fuelPrice;
  const sportMonthlyCost = (monthlyKm / sportKml) * fuelPrice;

  const ecoAnnualCost = (annualKm / ecoKml) * fuelPrice;
  const sportAnnualCost = (annualKm / sportKml) * fuelPrice;

  const annualSavings = Math.max(0, sportAnnualCost - ecoAnnualCost);
  const rearTireCost = config.pneuTraseiroPrice > 0 ? config.pneuTraseiroPrice : 460;
  const revisionCost = config.periodicRevisionAverageCost > 0 ? config.periodicRevisionAverageCost : 415.32;

  return (
    <Card>
      <Text style={styles.title}>Estilo de pilotagem</Text>
      <Text style={styles.subtitle}>
        Comparativo de consumo em {config.motoName || 'Bajaj Pulsar NS 200'}
      </Text>

      <View style={styles.comparisonRow}>
        <View style={styles.styleCard}>
          <View style={styles.styleHeader}>
            <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
            <Text style={styles.styleTitle}>Econômica</Text>
          </View>
          <Text style={[styles.kmlValue, TABULAR_NUMS]}>32 km/L</Text>
          <Text style={styles.styleDesc}>Trocas até ~6.000 RPM</Text>

          <View style={styles.divider} />

          <Text style={styles.costLabel}>Custo mensal</Text>
          <Text style={[styles.costValue, TABULAR_NUMS, { color: COLORS.success }]}>
            {formatCurrency(ecoMonthlyCost)}
          </Text>
        </View>

        <View style={styles.styleCard}>
          <View style={styles.styleHeader}>
            <View style={[styles.dot, { backgroundColor: COLORS.danger }]} />
            <Text style={styles.styleTitle}>Esportiva</Text>
          </View>
          <Text style={[styles.kmlValue, TABULAR_NUMS]}>24 km/L</Text>
          <Text style={styles.styleDesc}>Esticando até ~9.500 RPM</Text>

          <View style={styles.divider} />

          <Text style={styles.costLabel}>Custo mensal</Text>
          <Text style={[styles.costValue, TABULAR_NUMS, { color: COLORS.danger }]}>
            {formatCurrency(sportMonthlyCost)}
          </Text>
        </View>
      </View>

      <View style={styles.savingsBox}>
        <View style={styles.savingsHeader}>
          <Text style={styles.savingsTitle}>Economia potencial ao ano</Text>
          <Text style={[styles.savingsAmount, TABULAR_NUMS]}>
            {formatCurrency(annualSavings)}
          </Text>
        </View>
        <Text style={[styles.savingsSub, TABULAR_NUMS]}>
          Equivale a cerca de {Math.round(annualSavings / revisionCost)} revisões ou{' '}
          {Math.round(annualSavings / rearTireCost)} pneu traseiro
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
  comparisonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  styleCard: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
  },
  styleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
  },
  styleTitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  kmlValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xl,
    fontWeight: '500',
  },
  styleDesc: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  costLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  costValue: {
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    marginTop: 2,
  },
  savingsBox: {
    backgroundColor: COLORS.bgInput,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  savingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.xs,
  },
  savingsTitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '400',
  },
  savingsAmount: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },
  savingsSub: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
});
