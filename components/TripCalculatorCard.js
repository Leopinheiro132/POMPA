import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';

export function TripCalculatorCard({ config }) {
  const [tripDistanceKm, setTripDistanceKm] = useState('350');
  const [tollsCost, setTollsCost] = useState('45');

  if (!config) return null;

  const distance = parseFloat(tripDistanceKm) || 0;
  const tolls = parseFloat(tollsCost) || 0;
  const kml = config.fuelEfficiency > 0 ? config.fuelEfficiency : 30;
  const fuelPrice = config.fuelPrice || 6.85;

  const litersNeeded = distance / kml;
  const fuelCost = litersNeeded * fuelPrice;
  const tankCapacity = 12;
  const tankRange = tankCapacity * kml;
  const safeStopInterval = Math.round(tankRange * 0.8);
  const stopsNeeded = safeStopInterval > 0 ? Math.floor(distance / safeStopInterval) : 0;

  const costPerKm = (fuelPrice / kml) + 0.15;
  const totalTripCost = (distance * costPerKm) + tolls;

  return (
    <Card>
      <Text style={styles.title}>Simulador de viagem</Text>
      <Text style={styles.subtitle}>
        Estimativa de consumo, paradas e pedágio por trajeto
      </Text>

      <View style={styles.formRow}>
        <View style={styles.halfWidth}>
          <Input
            label="Distância"
            value={tripDistanceKm}
            onChangeText={setTripDistanceKm}
            keyboardType="numeric"
            placeholder="350"
            suffix="km"
          />
        </View>
        <View style={styles.halfWidth}>
          <Input
            label="Pedágios"
            value={tollsCost}
            onChangeText={setTollsCost}
            keyboardType="numeric"
            placeholder="45"
            prefix="R$"
          />
        </View>
      </View>

      <View style={styles.resultsGrid}>
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>Combustível</Text>
          <Text style={[styles.resultValue, TABULAR_NUMS]}>
            {formatNumber(litersNeeded, 1)} L
          </Text>
          <Text style={[styles.resultSub, TABULAR_NUMS]}>
            {formatCurrency(fuelCost)}
          </Text>
        </View>

        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>Abastecimentos</Text>
          <Text style={[styles.resultValue, TABULAR_NUMS]}>
            {stopsNeeded > 0 ? `${stopsNeeded} ${stopsNeeded === 1 ? 'parada' : 'paradas'}` : 'Direto'}
          </Text>
          <Text style={[styles.resultSub, TABULAR_NUMS]}>
            A cada ~{safeStopInterval} km
          </Text>
        </View>

        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>Custo total</Text>
          <Text style={[styles.resultValue, TABULAR_NUMS, { color: COLORS.accent }]}>
            {formatCurrency(totalTripCost)}
          </Text>
          <Text style={styles.resultSub}>Gasolina, pedágio e desgaste</Text>
        </View>
      </View>

      <Text style={[styles.noteText, TABULAR_NUMS]}>
        Tanque de 12 L com autonomia total de ~{formatNumber(tankRange, 0)} km
      </Text>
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
  formRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfWidth: {
    flex: 1,
  },
  resultsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  resultBox: {
    flex: 1,
    backgroundColor: COLORS.bgInput,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  resultLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
    marginBottom: SPACING.xs,
  },
  resultValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  resultSub: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  noteText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
});
