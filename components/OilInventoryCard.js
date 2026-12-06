import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Edit2, X } from 'lucide-react-native';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { PressableScale } from './ui/PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../constants/theme';
import { formatCurrency, formatNumber } from '../utils/calculations';

export function OilInventoryCard({ config, breakdown, onChangeConfig }) {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [stockInput, setStockInput] = useState('');

  if (!config || !breakdown) return null;

  const lastOilChangeKm = config.lastChangedKmMap?.oil || 0;
  const lastOilFilterKm = config.lastChangedKmMap?.oil_filter || 0;
  const currentKm = config.currentOdometer;

  const nextOilChangeKm = lastOilChangeKm + config.oilChangeIntervalKm;
  const kmToOilChange = Math.max(0, nextOilChangeKm - currentKm);

  const nextFilterChangeKm = lastOilFilterKm + config.oilFilterIntervalKm;
  const nextOilChangeWithFilter = nextOilChangeKm >= nextFilterChangeKm;

  const litersNeeded = nextOilChangeWithFilter
    ? config.oilCapacityWithFilter
    : config.oilCapacityNoFilter;

  const litersToFill = Math.max(0, litersNeeded - config.garageOilStockLiters);
  const bottlesToBuy = Math.ceil(litersToFill);
  const leftoverAfterChange = config.garageOilStockLiters + bottlesToBuy - litersNeeded;

  const handleOpenEditModal = () => {
    setStockInput(String(config.garageOilStockLiters));
    setModalVisible(true);
  };

  const handleSaveStock = (newStockValue) => {
    const val = parseFloat(newStockValue);
    if (Number.isNaN(val) || val < 0) {
      Alert.alert('Valor inválido', 'Digite uma quantidade em litros igual ou maior que zero.');
      return;
    }

    if (onChangeConfig) {
      onChangeConfig({ garageOilStockLiters: val });
    }
    setModalVisible(false);
  };

  const handleQuickAdd = (delta) => {
    const current = parseFloat(stockInput) || 0;
    const updated = Math.max(0, parseFloat((current + delta).toFixed(2)));
    setStockInput(String(updated));
  };

  return (
    <Card>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Estoque de óleo na garagem</Text>
          <Text style={[styles.subtitle, TABULAR_NUMS]}>
            Motul 20W50 semissintético · {formatCurrency(config.oilPricePerLiter)}/L
          </Text>
        </View>
        <PressableScale style={styles.editBtn} onPress={handleOpenEditModal} hitSlop={6}>
          <View style={styles.editBtnInner}>
            <Edit2 size={14} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
            <Text style={styles.editBtnText}>Ajustar</Text>
          </View>
        </PressableScale>
      </View>

      <View style={styles.stockRow}>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Sobra atual</Text>
          <Text style={[styles.stockValue, TABULAR_NUMS, { color: COLORS.success }]}>
            {formatNumber(config.garageOilStockLiters, 1)} L
          </Text>
        </View>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Próx. troca</Text>
          <Text
            style={[
              styles.stockValue,
              TABULAR_NUMS,
              { color: kmToOilChange < 500 ? COLORS.danger : COLORS.accent },
            ]}
          >
            {formatNumber(kmToOilChange, 0)} km
          </Text>
        </View>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Filtro incluso</Text>
          <Text style={styles.stockValue}>
            {nextOilChangeWithFilter ? 'Sim' : 'Não'}
          </Text>
        </View>
      </View>

      {config.garageOilStockLiters > 0 ? (
        <View style={styles.savingsBanner}>
          <Text style={styles.savingsText}>
            {bottlesToBuy === 0
              ? 'O estoque atual cobre integralmente a próxima troca'
              : `Com ${formatNumber(config.garageOilStockLiters, 1)} L guardados, você precisará comprar apenas ${bottlesToBuy} frasco de 1 L`}
          </Text>
        </View>
      ) : null}

      <View style={styles.nextChange}>
        <Text style={[styles.nextTitle, TABULAR_NUMS]}>
          Próxima troca ({formatNumber(nextOilChangeKm, 0)} km)
        </Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Capacidade necessária</Text>
          <Text style={[styles.detailValue, TABULAR_NUMS]}>
            {formatNumber(litersNeeded, 1)} L ({nextOilChangeWithFilter ? 'com filtro' : 'sem filtro'})
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Sobra disponível</Text>
          <Text style={[styles.detailValue, TABULAR_NUMS, { color: COLORS.success }]}>
            {formatNumber(config.garageOilStockLiters, 1)} L
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Frascos de 1 L a comprar</Text>
          <Text style={[styles.detailValue, TABULAR_NUMS]}>
            {bottlesToBuy > 0
              ? `${bottlesToBuy} L (${formatCurrency(bottlesToBuy * config.oilPricePerLiter)})`
              : '0 L'}
          </Text>
        </View>

        {nextOilChangeWithFilter ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Filtro de óleo</Text>
            <Text style={[styles.detailValue, TABULAR_NUMS]}>
              {formatCurrency(config.oilFilterPrice)}
            </Text>
          </View>
        ) : null}

        <View style={[styles.detailRow, styles.detailTotal]}>
          <Text style={styles.detailTotalLabel}>Nova sobra após a troca</Text>
          <Text style={[styles.detailTotalValue, TABULAR_NUMS]}>
            {formatNumber(leftoverAfterChange, 1)} L
          </Text>
        </View>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.md }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleBox}>
                <Text style={styles.modalTitle}>Sobra de óleo na garagem</Text>
                <Text style={styles.modalSubtitle}>
                  Ajuste o volume restante de trocas anteriores
                </Text>
              </View>
              <PressableScale onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <X size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
              </PressableScale>
            </View>

            <Input
              label="Quantidade em estoque"
              value={stockInput}
              onChangeText={setStockInput}
              keyboardType="numeric"
              placeholder="0.8"
              suffix="L"
            />

            <Text style={styles.quickLabel}>Ajuste rápido</Text>
            <View style={styles.quickButtonsRow}>
              <PressableScale style={styles.quickBtn} onPress={() => handleQuickAdd(0.2)}>
                <Text style={[styles.quickBtnText, TABULAR_NUMS]}>+ 0,2 L</Text>
              </PressableScale>
              <PressableScale style={styles.quickBtn} onPress={() => handleQuickAdd(0.4)}>
                <Text style={[styles.quickBtnText, TABULAR_NUMS]}>+ 0,4 L</Text>
              </PressableScale>
              <PressableScale style={styles.quickBtn} onPress={() => handleQuickAdd(0.8)}>
                <Text style={[styles.quickBtnText, TABULAR_NUMS]}>+ 0,8 L</Text>
              </PressableScale>
              <PressableScale
                style={[styles.quickBtn, styles.quickBtnDanger]}
                onPress={() => setStockInput('0')}
              >
                <Text style={[styles.quickBtnText, { color: COLORS.danger }]}>Zerar</Text>
              </PressableScale>
            </View>

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalVisible(false)}
                style={styles.modalBtn}
              />
              <Button
                title="Salvar estoque"
                variant="primary"
                onPress={() => handleSaveStock(stockInput)}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </Card>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  editBtn: {
    minHeight: 32,
    backgroundColor: COLORS.bgElevated,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  editBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editBtnText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    backgroundColor: COLORS.bgInput,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: SPACING.sm,
  },
  stockItem: {
    flex: 1,
  },
  stockLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  stockValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
    marginTop: 2,
  },
  savingsBanner: {
    backgroundColor: COLORS.bgInput,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  savingsText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
  },
  nextChange: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  nextTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },
  detailValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  detailTotal: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
  },
  detailTotalLabel: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  detailTotalValue: {
    color: COLORS.success,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.bgModal,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bgCard,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    borderTopWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  modalTitleBox: {
    flex: 1,
  },
  modalTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },
  modalSubtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  quickButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  quickBtn: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
  },
  quickBtnDanger: {
    borderColor: 'rgba(217, 83, 79, 0.35)',
  },
  quickBtnText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modalBtn: {
    flex: 1,
  },
});
