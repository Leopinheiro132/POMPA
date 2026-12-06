import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gauge, Settings } from 'lucide-react-native';
import { Card } from './ui/Card';
import { PressableScale } from './ui/PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';

export function ExecutiveHeaderWidget({ config, breakdown, onOpenOdometer, onOpenSettings }) {
  if (!config || !breakdown) return null;

  const currentKm = config.currentOdometer || 0;
  const costPerKm = breakdown.totalCostPerKm || 0;
  const fuelKm = breakdown.fuelCostPerKm || 0;
  const maintKm =
    (breakdown.oilCostPerKm || 0) +
    (breakdown.oilFilterCostPerKm || 0) +
    (breakdown.rearTireCostPerKm || 0) +
    (breakdown.frontTireCostPerKm || 0) +
    (breakdown.brakesCostPerKm || 0) +
    (breakdown.chainCostPerKm || 0) +
    (breakdown.revisionCostPerKm || 0);
  const reserveKm = breakdown.reserveCostPerKm || 0;
  const totalParts = fuelKm + maintKm + reserveKm || 1;

  const fuelPct = Math.max(2, (fuelKm / totalParts) * 100);
  const maintPct = Math.max(2, (maintKm / totalParts) * 100);
  const reservePct = Math.max(2, (reserveKm / totalParts) * 100);

  return (
    <View style={styles.container}>
      {/* Cabeçalho da moto */}
      <View style={styles.headerBar}>
        <View style={styles.riderInfo}>
          <View style={styles.titleRow}>
            <View style={styles.statusDot} />
            <Text style={styles.motoName} numberOfLines={1}>
              {config.motoName || 'Bajaj Pulsar NS 200'}
            </Text>
          </View>
          <Text style={[styles.odometerText, TABULAR_NUMS]}>
            Odômetro {formatNumber(currentKm, 0)} km
          </Text>
        </View>

        <View style={styles.headerActions}>
          <PressableScale
            onPress={onOpenOdometer}
            accessibilityLabel="Abrir odômetro"
            style={styles.actionBtn}
          >
            <Gauge size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.textPrimary} />
          </PressableScale>
          <PressableScale
            onPress={onOpenSettings}
            accessibilityLabel="Abrir configurações"
            style={styles.actionBtn}
          >
            <Settings size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
          </PressableScale>
        </View>
      </View>

      {/* Mostrador principal — Custo por KM */}
      <Card style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>Custo operacional por km</Text>

        <View style={styles.bigValueRow}>
          <Text style={[styles.bigValueText, TABULAR_NUMS]}>
            {formatCurrency(costPerKm)}
          </Text>
          <Text style={styles.perKmText}>/ km</Text>
        </View>

        <Text style={styles.heroSubText}>
          Inclui combustível, manutenção preventiva, revisões e reserva
        </Text>

        {/* Barra de composição proporcional */}
        <View style={styles.proportionBar}>
          <View style={[styles.segmentFuel, { flex: fuelPct }]} />
          <View style={[styles.segmentMaint, { flex: maintPct }]} />
          <View style={[styles.segmentReserve, { flex: reservePct }]} />
        </View>

        <View style={styles.breakdownRow}>
          <View style={styles.breakdownItem}>
            <View style={styles.legendLabelRow}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.accent }]} />
              <Text style={styles.pillLabel}>Combustível</Text>
            </View>
            <Text style={[styles.pillValue, TABULAR_NUMS]}>
              {formatCurrency(fuelKm)}/km
            </Text>
          </View>

          <View style={styles.breakdownItem}>
            <View style={styles.legendLabelRow}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.textSecondary }]} />
              <Text style={styles.pillLabel}>Manutenção</Text>
            </View>
            <Text style={[styles.pillValue, TABULAR_NUMS]}>
              {formatCurrency(maintKm)}/km
            </Text>
          </View>

          <View style={styles.breakdownItem}>
            <View style={styles.legendLabelRow}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.textMuted }]} />
              <Text style={styles.pillLabel}>Reserva</Text>
            </View>
            <Text style={[styles.pillValue, TABULAR_NUMS]}>
              {formatCurrency(reserveKm)}/km
            </Text>
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  riderInfo: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.success,
  },
  motoName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },
  odometerText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
    marginLeft: 14,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heroCard: {
    padding: SPACING.xl,
  },
  heroEyebrow: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '400',
    marginBottom: SPACING.xs,
  },
  bigValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: SPACING.xs,
  },
  bigValueText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.display,
    fontWeight: '500',
    letterSpacing: -0.8,
  },
  perKmText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.md,
    fontWeight: '400',
    marginLeft: SPACING.xs,
  },
  heroSubText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
    marginBottom: SPACING.lg,
  },
  proportionBar: {
    flexDirection: 'row',
    height: 6,
    gap: 2,
    borderRadius: BORDER_RADIUS.xs,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  segmentFuel: {
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  segmentMaint: {
    backgroundColor: COLORS.textSecondary,
    borderRadius: 2,
  },
  segmentReserve: {
    backgroundColor: COLORS.textMuted,
    borderRadius: 2,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  breakdownItem: {
    flex: 1,
  },
  legendLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
  },
  pillLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  pillValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    marginLeft: 12,
  },
});
