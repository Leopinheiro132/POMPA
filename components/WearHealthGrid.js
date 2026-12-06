import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Droplets, Disc, CircleDot, Link2, Wind, X } from 'lucide-react-native';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { ProgressBar } from './ui/ProgressBar';
import { PressableScale } from './ui/PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../constants/theme';
import { formatNumber, getWearPercentage, getKmRemaining } from '../utils/calculations';

const WEAR_ITEMS = [
  {
    id: 'oil',
    name: 'Óleo do motor',
    subtitle: 'Motul 20W50 semissintético',
    icon: Droplets,
    getLifespan: (c) => c.oilChangeIntervalKm,
    getCost: (c) => c.oilPricePerLiter * 2,
    logType: 'oil',
  },
  {
    id: 'oil_filter',
    name: 'Filtro de óleo',
    subtitle: 'Troca periódica',
    icon: Wind,
    getLifespan: (c) => c.oilFilterIntervalKm,
    getCost: (c) => c.oilFilterPrice,
    logType: 'oil_filter',
  },
  {
    id: 'tire_rear',
    name: 'Pneu traseiro',
    subtitle: 'Pirelli 140/70-17',
    icon: Disc,
    getLifespan: (c) => c.pneuTraseiroLifespanKm,
    getCost: (c) => c.pneuTraseiroPrice,
    logType: 'tire_rear',
  },
  {
    id: 'tire_front',
    name: 'Pneu dianteiro',
    subtitle: 'Pirelli 110/70-17',
    icon: Disc,
    getLifespan: (c) => c.pneuDianteiroLifespanKm,
    getCost: (c) => c.pneuDianteiroPrice,
    logType: 'tire_front',
  },
  {
    id: 'brakes',
    name: 'Pastilhas de freio',
    subtitle: 'Dianteira, traseira e fluido',
    icon: CircleDot,
    getLifespan: (c) => c.pastilhasLifespanKm,
    getCost: (c) => c.pastilhasPincasCost,
    logType: 'brakes',
  },
  {
    id: 'chain',
    name: 'Kit relação',
    subtitle: 'Coroa, pinhão e corrente',
    icon: Link2,
    getLifespan: (c) => c.relacaoLifespanKm,
    getCost: (c) => c.relacaoCost,
    logType: 'chain',
  },
];

export function WearHealthGrid({ config, onQuickLogService }) {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [form, setForm] = useState({
    odometerKm: '',
    totalCost: '',
    date: new Date().toISOString().split('T')[0],
  });

  if (!config) return null;

  const handleOpenModal = (item) => {
    setSelectedItem(item);
    const estimatedCost = item.getCost(config);
    setForm({
      odometerKm: String(config.currentOdometer),
      totalCost: String(estimatedCost.toFixed(2)),
      date: new Date().toISOString().split('T')[0],
    });
    setModalVisible(true);
  };

  const handleConfirmLog = () => {
    const parsedKm = parseFloat(form.odometerKm);
    if (!form.odometerKm || Number.isNaN(parsedKm) || parsedKm <= 0) {
      Alert.alert('Valor inválido', 'Informe uma quilometragem maior que zero.');
      return;
    }

    const customCost = parseFloat(form.totalCost) || selectedItem.getCost(config);

    if (onQuickLogService) {
      onQuickLogService(selectedItem.name, customCost, selectedItem.logType, parsedKm, form.date);
    }
    setModalVisible(false);
  };

  return (
    <Card>
      <Text style={styles.title}>Saúde das peças</Text>
      <Text style={styles.subtitle}>
        Vida útil restante estimada pelo odômetro atual
      </Text>

      <View style={styles.grid}>
        {WEAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const lifespanKm = item.getLifespan(config) || 1;
          const lastChangedKm = config.lastChangedKmMap?.[item.id] || 0;
          const remainingPct = getWearPercentage(config.currentOdometer, lastChangedKm, lifespanKm);
          const kmRemaining = getKmRemaining(config.currentOdometer, lastChangedKm, lifespanKm);
          const isCritical = remainingPct <= 20;
          const isAttention = remainingPct > 20 && remainingPct <= 45;
          const barColor = isCritical
            ? COLORS.danger
            : isAttention
              ? COLORS.accent
              : COLORS.success;

          return (
            <View key={item.id} style={styles.wearItemBox}>
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <Icon size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
                </View>
                <View style={styles.titleContainer}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                </View>
                <PressableScale
                  onPress={() => handleOpenModal(item)}
                  hitSlop={6}
                  style={styles.logChipBtn}
                >
                  <Text style={styles.logChipText}>Registrar troca</Text>
                </PressableScale>
              </View>

              <ProgressBar
                value={remainingPct}
                color={barColor}
                showPercentage={false}
                style={styles.progress}
              />

              <View style={styles.metaRow}>
                <Text style={[styles.metaText, TABULAR_NUMS]}>
                  {remainingPct.toFixed(0)}% restante
                </Text>
                <Text style={[styles.metaText, TABULAR_NUMS, isCritical && styles.criticalText]}>
                  {kmRemaining <= 0
                    ? 'Troca vencida'
                    : `${formatNumber(kmRemaining, 0)} km restantes`}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Sheet de registro de troca */}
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
                <Text style={styles.modalTitle}>
                  {selectedItem ? `Registrar troca: ${selectedItem.name}` : 'Registrar troca'}
                </Text>
                <Text style={styles.modalSubtitle}>
                  Informe o km e o valor pago no serviço
                </Text>
              </View>
              <PressableScale onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <X size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
              </PressableScale>
            </View>

            <Input
              label="Quilometragem da troca"
              value={form.odometerKm}
              onChangeText={(v) => setForm({ ...form, odometerKm: v })}
              keyboardType="numeric"
              placeholder="12500"
              suffix="km"
            />

            <Input
              label="Valor pago"
              value={form.totalCost}
              onChangeText={(v) => setForm({ ...form, totalCost: v })}
              keyboardType="numeric"
              placeholder="88.00"
              prefix="R$"
            />

            <Input
              label="Data do serviço"
              value={form.date}
              onChangeText={(v) => setForm({ ...form, date: v })}
              placeholder="AAAA-MM-DD"
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalVisible(false)}
                style={styles.modalBtn}
              />
              <Button
                title="Salvar troca"
                variant="primary"
                onPress={handleConfirmLog}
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
  grid: {
    gap: SPACING.sm,
  },
  wearItemBox: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  itemName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  itemSubtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  logChipBtn: {
    minHeight: 32,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.xs,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  logChipText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  progress: {
    marginBottom: SPACING.xs,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  metaText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  criticalText: {
    color: COLORS.danger,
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
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  modalBtn: {
    flex: 1,
  },
});
