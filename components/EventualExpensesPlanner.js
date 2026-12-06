import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency } from '../utils/calculations';

export function EventualExpensesPlanner({ config, breakdown, onChangeConfig }) {
  const [frontCaliperRepair, setFrontCaliperRepair] = useState('180');
  const [rearCaliperRepair, setRearCaliperRepair] = useState('140');
  const [brakeFluidDot4, setBrakeFluidDot4] = useState('35');
  const [sparkPlugs3x, setSparkPlugs3x] = useState('110');
  const [clutchCable, setClutchCable] = useState('45');
  const [ipvaLicensing, setIpvaLicensing] = useState('380');

  if (!config || !breakdown) return null;

  const reservePerKm = config.emergencyReservePerKm || 0.05;
  const monthlyReserve = breakdown.monthlyReserveCost;
  const annualKm = breakdown.annualKm || 14196;
  const annualReserve = reservePerKm * annualKm;

  const frontCaliperVal = parseFloat(frontCaliperRepair) || 0;
  const rearCaliperVal = parseFloat(rearCaliperRepair) || 0;
  const brakeFluidVal = parseFloat(brakeFluidDot4) || 0;
  const calipersTotal = frontCaliperVal + rearCaliperVal + brakeFluidVal;
  const calipersCostPerKm = calipersTotal / 20000;

  const sparkPlugsVal = parseFloat(sparkPlugs3x) || 0;
  const clutchCableVal = parseFloat(clutchCable) || 0;
  const ipvaVal = parseFloat(ipvaLicensing) || 0;
  const ipvaCostPerKm = annualKm > 0 ? ipvaVal / annualKm : 0;
  const extraCostPerKm =
    sparkPlugsVal / 15000 + clutchCableVal / 12000 + ipvaCostPerKm + calipersCostPerKm;

  const months = [];
  let accumulated = 0;
  for (let i = 1; i <= 12; i++) {
    accumulated += monthlyReserve;
    months.push({ month: i, accumulated });
  }

  return (
    <View style={styles.wrapper}>
      <Card>
        <Text style={styles.title}>Fundo de reserva e eventuais</Text>
        <Text style={styles.subtitle}>
          Provisão para pinças de freio, itens ocasionais e documentação
        </Text>

        <View style={styles.reserveSummary}>
          <View style={styles.reserveMetric}>
            <Text style={styles.reserveMetricLabel}>Reserva mensal</Text>
            <Text style={[styles.reserveMetricValue, TABULAR_NUMS, { color: COLORS.accent }]}>
              {formatCurrency(monthlyReserve)}
            </Text>
          </View>
          <View style={styles.reserveMetric}>
            <Text style={styles.reserveMetricLabel}>Reserva anual</Text>
            <Text style={[styles.reserveMetricValue, TABULAR_NUMS]}>
              {formatCurrency(annualReserve)}
            </Text>
          </View>
          <View style={styles.reserveMetric}>
            <Text style={styles.reserveMetricLabel}>Taxa por km</Text>
            <Text style={[styles.reserveMetricValue, TABULAR_NUMS]}>
              {formatCurrency(reservePerKm)}
            </Text>
          </View>
        </View>

        <Input
          label="Reserva guardada por km"
          value={String(reservePerKm)}
          onChangeText={(v) => {
            const num = parseFloat(v) || 0;
            onChangeConfig({ emergencyReservePerKm: num });
          }}
          keyboardType="numeric"
          suffix="R$/km"
          style={styles.noBottomMargin}
        />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Pinças de freio e fluido DOT 4</Text>
        <Text style={styles.sectionSub}>Revisão estimada a cada 20.000 km</Text>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Pinça dianteira"
              value={frontCaliperRepair}
              onChangeText={setFrontCaliperRepair}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Pinça traseira"
              value={rearCaliperRepair}
              onChangeText={setRearCaliperRepair}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
        </View>

        <Input
          label="Fluido DOT 4 e sangria"
          value={brakeFluidDot4}
          onChangeText={setBrakeFluidDot4}
          keyboardType="numeric"
          prefix="R$"
        />

        <View style={styles.summaryBar}>
          <Text style={styles.summaryBarLabel}>Total do serviço</Text>
          <Text style={[styles.summaryBarValue, TABULAR_NUMS]}>
            {formatCurrency(calipersTotal)}{' '}
            <Text style={styles.summaryBarMuted}>({formatCurrency(calipersCostPerKm)}/km)</Text>
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Desgaste ocasional e documentação</Text>
        <Text style={styles.sectionSub}>Velas, cabo de embreagem e despesas anuais</Text>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="3 velas DTS-i"
              value={sparkPlugs3x}
              onChangeText={setSparkPlugs3x}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Cabo de embreagem"
              value={clutchCable}
              onChangeText={setClutchCable}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
        </View>

        <Input
          label="IPVA e licenciamento anual"
          value={ipvaLicensing}
          onChangeText={setIpvaLicensing}
          keyboardType="numeric"
          prefix="R$"
        />

        <View style={styles.summaryBar}>
          <Text style={styles.summaryBarLabel}>Impacto eventual por km</Text>
          <Text style={[styles.summaryBarValue, TABULAR_NUMS]}>
            {formatCurrency(extraCostPerKm)}/km
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Acumulação da reserva (12 meses)</Text>
        <Text style={styles.sectionSub}>Evolução mensal com o ritmo de rodagem atual</Text>

        <View style={styles.projectionList}>
          {months.map((m) => (
            <View key={m.month} style={styles.projectionRow}>
              <Text style={[styles.projectionLabel, TABULAR_NUMS]}>Mês {m.month}</Text>
              <View style={styles.projectionBar}>
                <View
                  style={[
                    styles.projectionFill,
                    { width: `${Math.min(100, (m.accumulated / (annualReserve || 1)) * 100)}%` },
                  ]}
                />
              </View>
              <Text style={[styles.projectionValue, TABULAR_NUMS]}>
                {formatCurrency(m.accumulated)}
              </Text>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.lg,
  },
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
  reserveSummary: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  reserveMetric: {
    flex: 1,
  },
  reserveMetricLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  reserveMetricValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    marginTop: 2,
  },
  noBottomMargin: {
    marginBottom: 0,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    marginBottom: 2,
  },
  sectionSub: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfWidth: {
    flex: 1,
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.bgInput,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  summaryBarLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },
  summaryBarValue: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  summaryBarMuted: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  projectionList: {
    gap: SPACING.sm,
  },
  projectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  projectionLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    width: 52,
  },
  projectionBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.bgElevated,
    borderRadius: BORDER_RADIUS.xs,
    marginHorizontal: SPACING.sm,
    overflow: 'hidden',
  },
  projectionFill: {
    height: 6,
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.xs,
  },
  projectionValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    width: 80,
    textAlign: 'right',
  },
});
