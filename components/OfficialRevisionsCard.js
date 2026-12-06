import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui/Card';
import { SegmentedControl } from './ui/FilterChips';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { BAJAJ_OFFICIAL_REVISIONS, BAJAJ_PARTS_SCHEDULE } from '../data/defaultConfig';

export function OfficialRevisionsCard({ currentOdometer = 0 }) {
  const [activeTab, setActiveTab] = useState('revisions');

  const nextRevision =
    BAJAJ_OFFICIAL_REVISIONS.find((r) => r.km > currentOdometer) ||
    BAJAJ_OFFICIAL_REVISIONS[BAJAJ_OFFICIAL_REVISIONS.length - 1];
  const kmToNextRevision = Math.max(0, nextRevision.km - currentOdometer);

  return (
    <Card>
      <Text style={styles.title}>Plano oficial Bajaj NS 200</Text>
      <Text style={styles.subtitle}>Revisões periódicas e intervalo de peças</Text>

      <View style={styles.nextRevisionBox}>
        <View style={styles.nextRevisionHeader}>
          <Text style={styles.nextRevisionLabel}>Próxima revisão na concessionária</Text>
          <Text style={[styles.nextRevisionCostValue, TABULAR_NUMS]}>
            {formatCurrency(nextRevision.totalCost)}
          </Text>
        </View>
        <Text style={[styles.nextRevisionKm, TABULAR_NUMS]}>
          {formatNumber(nextRevision.km, 0)} km ({nextRevision.months} {nextRevision.months === 1 ? 'mês' : 'meses'})
        </Text>
        <Text style={styles.nextRevisionDesc}>{nextRevision.description}</Text>
        <Text style={[styles.nextRevisionRemaining, TABULAR_NUMS]}>
          Faltam {formatNumber(kmToNextRevision, 0)} km · odômetro em {formatNumber(currentOdometer, 0)} km
        </Text>
      </View>

      <View style={styles.segmentWrap}>
        <SegmentedControl
          options={[
            { label: 'Revisões Bajaj', value: 'revisions' },
            { label: 'Tabela de peças', value: 'parts' },
          ]}
          selected={activeTab}
          onSelect={setActiveTab}
        />
      </View>

      {activeTab === 'revisions' ? (
        <View style={styles.listContainer}>
          {BAJAJ_OFFICIAL_REVISIONS.map((item) => {
            const isCompleted = currentOdometer >= item.km;
            const isNext = nextRevision.km === item.km;

            return (
              <View
                key={item.km}
                style={[
                  styles.revisionCard,
                  isNext && styles.revisionCardNext,
                  isCompleted && styles.revisionCardCompleted,
                ]}
              >
                <View style={styles.revisionCardHeader}>
                  <View style={styles.kmRow}>
                    {isNext ? <View style={styles.nextDot} /> : null}
                    <Text style={[styles.kmBadgeText, TABULAR_NUMS]}>
                      {formatNumber(item.km, 0)} km
                    </Text>
                    <Text style={styles.monthBadgeText}>
                      · {item.months} {item.months === 1 ? 'mês' : 'meses'}
                    </Text>
                  </View>

                  <Text style={[styles.revisionTotalPrice, TABULAR_NUMS]}>
                    {formatCurrency(item.totalCost)}
                  </Text>
                </View>

                <Text style={styles.revisionDesc}>{item.description}</Text>

                <View style={styles.revisionMetaRow}>
                  <Text style={[styles.detailMetaText, TABULAR_NUMS]}>
                    {item.itemsCount} itens · Peças {formatCurrency(item.partsCost)}
                  </Text>
                  <Text style={[styles.detailMetaText, TABULAR_NUMS]}>
                    M.O. {item.laborStatus === 'Gratuita' ? 'Grátis' : formatCurrency(item.laborCost)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.listContainer}>
          {BAJAJ_PARTS_SCHEDULE.map((part) => (
            <View key={part.id} style={styles.partCard}>
              <View style={styles.partHeader}>
                <Text style={styles.partName}>{part.name}</Text>
                <Text style={[styles.partKmText, TABULAR_NUMS]}>
                  Cada {formatNumber(part.intervalKm, 0)} km
                </Text>
              </View>
              <Text style={styles.partSpec}>{part.spec}</Text>
              <Text style={[styles.partMonths, TABULAR_NUMS]}>
                Validade máxima: {part.maxMonths} meses
              </Text>
            </View>
          ))}
        </View>
      )}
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
  nextRevisionBox: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  nextRevisionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  nextRevisionLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  nextRevisionCostValue: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  nextRevisionKm: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },
  nextRevisionDesc: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
    lineHeight: 18,
  },
  nextRevisionRemaining: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  segmentWrap: {
    marginBottom: SPACING.md,
  },
  listContainer: {
    gap: SPACING.sm,
  },
  revisionCard: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  revisionCardNext: {
    borderColor: COLORS.accentBorder,
  },
  revisionCardCompleted: {
    opacity: 0.65,
  },
  revisionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  kmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nextDot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
  },
  kmBadgeText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  monthBadgeText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  revisionTotalPrice: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  revisionDesc: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  revisionMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailMetaText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  partCard: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  partHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  partName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    flex: 1,
  },
  partKmText: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  partSpec: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginBottom: 2,
  },
  partMonths: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
});
