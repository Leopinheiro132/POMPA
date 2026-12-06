import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui/Card';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';

export function RevisionScheduleCard({ config, breakdown }) {
  if (!config || !breakdown) return null;

  const revisionIntervalKm = config.revisionIntervalKm || 5000;
  const currentKm = config.currentOdometer || 0;

  const nextRevisionKm = Math.ceil((currentKm + 1) / revisionIntervalKm) * revisionIntervalKm;
  const kmToNextRevision = Math.max(0, nextRevisionKm - currentKm);

  const monthsToRevision = breakdown.monthlyKm > 0 ? kmToNextRevision / breakdown.monthlyKm : 0;
  const nextRevisionDate = new Date();
  nextRevisionDate.setMonth(nextRevisionDate.getMonth() + Math.ceil(monthsToRevision));

  const revisions = [];
  for (let i = 0; i < 5; i++) {
    const revKm = nextRevisionKm + i * revisionIntervalKm;
    const kmAway = revKm - currentKm;
    const monthsAway = breakdown.monthlyKm > 0 ? kmAway / breakdown.monthlyKm : 0;
    const estimatedDate = new Date();
    estimatedDate.setMonth(estimatedDate.getMonth() + Math.ceil(monthsAway));

    revisions.push({
      km: revKm,
      kmAway,
      cost: config.periodicRevisionAverageCost,
      estimatedDate: estimatedDate.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
      isCurrent: i === 0,
    });
  }

  return (
    <Card>
      <Text style={styles.title}>Agenda de revisões</Text>
      <Text style={[styles.subtitle, TABULAR_NUMS]}>
        Intervalo de {formatNumber(revisionIntervalKm, 0)} km · média {formatCurrency(config.periodicRevisionAverageCost)}
      </Text>

      <View style={styles.nextRevision}>
        <View style={styles.nextHeader}>
          <Text style={styles.nextLabel}>Próxima parada</Text>
          <Text style={[styles.nextMeta, TABULAR_NUMS]}>
            Faltam {formatNumber(kmToNextRevision, 0)} km
          </Text>
        </View>
        <Text style={[styles.nextKm, TABULAR_NUMS]}>
          {formatNumber(nextRevisionKm, 0)} km
        </Text>
        <Text style={styles.nextDate}>
          Previsão: {nextRevisionDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
        </Text>
      </View>

      <View style={styles.timeline}>
        {revisions.map((rev, index) => (
          <View key={rev.km} style={styles.timelineItem}>
            <View style={styles.railCol}>
              <View style={[styles.timelineDot, rev.isCurrent && styles.timelineDotActive]} />
              {index < revisions.length - 1 ? <View style={styles.timelineLine} /> : null}
            </View>
            <View style={styles.timelineContent}>
              <Text style={[styles.timelineKm, TABULAR_NUMS, rev.isCurrent && { color: COLORS.accent }]}>
                {formatNumber(rev.km, 0)} km
              </Text>
              <Text style={[styles.timelineMeta, TABULAR_NUMS]}>
                {formatCurrency(rev.cost)} · {rev.estimatedDate}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.monthlyCost}>
        <Text style={styles.monthlyCostLabel}>Provisão mensal</Text>
        <Text style={[styles.monthlyCostValue, TABULAR_NUMS]}>
          {formatCurrency(breakdown.monthlyRevisionCost)}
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
  nextRevision: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  nextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  nextLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  nextKm: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.xxl,
    fontWeight: '500',
    marginBottom: 2,
  },
  nextMeta: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },
  nextDate: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 44,
  },
  railCol: {
    width: 20,
    alignItems: 'center',
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.borderStrong,
    marginTop: 5,
  },
  timelineDotActive: {
    backgroundColor: COLORS.accent,
  },
  timelineLine: {
    width: 1,
    flex: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingBottom: SPACING.md,
    paddingLeft: SPACING.sm,
  },
  timelineKm: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  timelineMeta: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  monthlyCost: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  monthlyCostLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },
  monthlyCostValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
});
