import React from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { ExternalLink, RefreshCw } from 'lucide-react-native';
import { PressableScale } from './PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../../constants/theme';
import { formatCurrency } from '../../utils/calculations';

export function PriceCard({ item, onRefresh }) {
  const url =
    item.url ||
    `https://lista.mercadolivre.com.br/${encodeURIComponent(item.search_query || 'bajaj ns 200')}`;

  const handleOpenUrl = () => {
    Linking.openURL(url);
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.queryLabel} numberOfLines={1}>
          {item.search_query || 'Peça compatível'}
        </Text>
        <Text style={[styles.price, TABULAR_NUMS]}>{formatCurrency(item.price)}</Text>
      </View>

      <Text style={styles.productName} numberOfLines={2}>
        {item.product_name}
      </Text>

      <View style={styles.actionsRow}>
        <PressableScale onPress={onRefresh} style={styles.refreshBtn}>
          <View style={styles.btnInner}>
            <RefreshCw size={14} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
            <Text style={styles.refreshBtnText}>Atualizar</Text>
          </View>
        </PressableScale>

        <PressableScale onPress={handleOpenUrl} style={styles.buyBtn}>
          <View style={styles.btnInner}>
            <Text style={styles.buyBtnText}>Abrir oferta</Text>
            <ExternalLink size={14} strokeWidth={ICON.strokeWidth} color={COLORS.textDark} />
          </View>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.xs,
    gap: SPACING.md,
  },
  queryLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    flex: 1,
  },
  price: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.xl,
    fontWeight: '600',
  },
  productName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  refreshBtn: {
    minHeight: 36,
    backgroundColor: COLORS.bgElevated,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  refreshBtnText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  buyBtn: {
    minHeight: 36,
    backgroundColor: COLORS.textPrimary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
  },
  buyBtnText: {
    color: COLORS.textDark,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
});
