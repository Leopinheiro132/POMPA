import React, { useRef, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { Card } from './ui/Card';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';
import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';

echarts.use([SVGRenderer, BarChart, GridComponent]);

function CostDistributionChart({ costItems, totalKmCost, chartWidth }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const sorted = useMemo(
    () => [...costItems].filter((i) => i.value > 0).sort((a, b) => a.value - b.value),
    [costItems]
  );

  const maxIndex = sorted.length - 1;
  const chartHeight = Math.max(120, sorted.length * 28 + 16);

  useEffect(() => {
    if (!chartRef.current || sorted.length === 0) return;

    const option = {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 350,
      animationEasing: 'cubicOut',
      grid: { top: 6, right: 48, bottom: 6, left: 108, containLabel: false },
      xAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(244, 244, 246, 0.06)', type: 'dashed' } },
        axisLabel: { show: false },
      },
      yAxis: {
        type: 'category',
        data: sorted.map((i) => i.name),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: COLORS.textSecondary,
          fontSize: 11,
          fontWeight: '400',
        },
      },
      series: [
        {
          type: 'bar',
          data: sorted.map((i, idx) => ({
            value: Math.round((i.value / totalKmCost) * 100),
            itemStyle: {
              color: idx === maxIndex ? COLORS.accent : '#4B4F58',
              borderRadius: [0, 3, 3, 0],
            },
          })),
          barWidth: 10,
          label: {
            show: true,
            position: 'right',
            formatter: (p) => `${p.value}%`,
            color: COLORS.textMuted,
            fontSize: 11,
            fontWeight: '500',
          },
        },
      ],
    };

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark', {
        renderer: 'svg',
        width: chartWidth,
        height: chartHeight,
      });
    }
    chartInstance.current.setOption(option);

    return () => {
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, [sorted, totalKmCost, maxIndex, chartWidth, chartHeight]);

  return <SvgChart ref={chartRef} useRNGH style={{ height: chartHeight, width: '100%' }} />;
}

export function FinancialCharts({ config, breakdown }) {
  const { width } = useWindowDimensions();

  const costItems = useMemo(() => {
    if (!breakdown) return [];
    return [
      { name: 'Gasolina', value: breakdown.fuelCostPerKm },
      { name: 'Óleo + filtro', value: breakdown.oilCostPerKm + breakdown.oilFilterCostPerKm },
      { name: 'Revisão 5k', value: breakdown.revisionCostPerKm },
      { name: 'Pneu traseiro', value: breakdown.rearTireCostPerKm },
      { name: 'Pneu dianteiro', value: breakdown.frontTireCostPerKm },
      { name: 'Freios', value: breakdown.brakesCostPerKm },
      { name: 'Kit relação', value: breakdown.chainCostPerKm },
      { name: 'Reserva', value: breakdown.reserveCostPerKm },
    ];
  }, [breakdown]);

  if (!config || !breakdown) return null;

  const chartWidth = Math.max(240, width - SPACING.lg * 4);
  const totalKmCost = breakdown.totalCostPerKm || 1;

  const monthlyFuel = breakdown.monthlyFuelCost || 0;
  const monthlyMaintenance =
    (breakdown.monthlyOilCost || 0) +
    (breakdown.monthlyTiresCost || 0) +
    (breakdown.monthlyBrakesChainCost || 0) +
    (breakdown.monthlyRevisionCost || 0);
  const monthlyReserve = breakdown.monthlyReserveCost || 0;
  const monthlyTotal = monthlyFuel + monthlyMaintenance + monthlyReserve || 1;

  const ledgerRows = [
    { label: 'Combustível', monthly: monthlyFuel, annual: monthlyFuel * 12, color: COLORS.accent },
    { label: 'Manutenção e revisões', monthly: monthlyMaintenance, annual: monthlyMaintenance * 12, color: COLORS.textSecondary },
    { label: 'Reserva de imprevistos', monthly: monthlyReserve, annual: monthlyReserve * 12, color: COLORS.textMuted },
  ];

  return (
    <View style={styles.container}>
      {/* Gráfico principal: Distribuição proporcional por km */}
      <Card>
        <View style={styles.cardHeader}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Distribuição por km</Text>
            <Text style={styles.subtitle}>Participação de cada item no custo total</Text>
          </View>
          <Text style={[styles.totalValue, TABULAR_NUMS]}>
            {formatCurrency(breakdown.totalCostPerKm)}/km
          </Text>
        </View>

        <CostDistributionChart
          costItems={costItems}
          totalKmCost={totalKmCost}
          chartWidth={chartWidth}
        />
      </Card>

      {/* Bloco complementar tabular: Orçamento mensal e anual */}
      <Card>
        <View style={styles.cardHeader}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Orçamento projetado</Text>
            <Text style={[styles.subtitle, TABULAR_NUMS]}>
              Base de {formatNumber(breakdown.monthlyKm, 0)} km/mês ({formatNumber(breakdown.annualKm, 0)} km/ano)
            </Text>
          </View>
        </View>

        <View style={styles.stackBar}>
          <View style={[styles.stackSeg, { flex: Math.max(2, (monthlyFuel / monthlyTotal) * 100), backgroundColor: COLORS.accent }]} />
          <View style={[styles.stackSeg, { flex: Math.max(2, (monthlyMaintenance / monthlyTotal) * 100), backgroundColor: COLORS.textSecondary }]} />
          <View style={[styles.stackSeg, { flex: Math.max(2, (monthlyReserve / monthlyTotal) * 100), backgroundColor: COLORS.textMuted }]} />
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.tableColLabel, styles.tableHeaderText]}>Categoria</Text>
          <Text style={[styles.tableColNum, styles.tableHeaderText]}>Mensal</Text>
          <Text style={[styles.tableColNum, styles.tableHeaderText]}>Anual</Text>
        </View>

        {ledgerRows.map((row) => (
          <View key={row.label} style={styles.tableRow}>
            <View style={[styles.tableColLabel, styles.labelWithDot]}>
              <View style={[styles.dot, { backgroundColor: row.color }]} />
              <Text style={styles.rowLabel} numberOfLines={1}>{row.label}</Text>
            </View>
            <Text style={[styles.tableColNum, styles.rowNum, TABULAR_NUMS]}>
              {formatCurrency(row.monthly)}
            </Text>
            <Text style={[styles.tableColNum, styles.rowNumMuted, TABULAR_NUMS]}>
              {formatCurrency(row.annual)}
            </Text>
          </View>
        ))}

        <View style={styles.tableTotalRow}>
          <Text style={[styles.tableColLabel, styles.totalLabel]}>Total estimado</Text>
          <Text style={[styles.tableColNum, styles.totalNum, TABULAR_NUMS]}>
            {formatCurrency(breakdown.totalMonthlyCost)}
          </Text>
          <Text style={[styles.tableColNum, styles.totalNum, TABULAR_NUMS]}>
            {formatCurrency(breakdown.totalAnnualCost)}
          </Text>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
    marginBottom: 2,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  totalValue: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  stackBar: {
    flexDirection: 'row',
    height: 8,
    gap: 2,
    borderRadius: BORDER_RADIUS.xs,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  stackSeg: {
    borderRadius: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableHeaderText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  tableTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: SPACING.md,
  },
  tableColLabel: {
    flex: 1.4,
  },
  tableColNum: {
    flex: 1,
    textAlign: 'right',
  },
  labelWithDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
  },
  rowLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    flex: 1,
  },
  rowNum: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  rowNumMuted: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  totalLabel: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  totalNum: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
});
