import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fuel, Plus, X } from 'lucide-react-native';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { ExpenseCard } from './ui/ExpenseCard';
import { FloatingActionButton } from './ui/FloatingActionButton';
import { EmptyState } from './ui/EmptyState';
import { FilterChips } from './ui/FilterChips';
import { PressableScale } from './ui/PressableScale';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../constants/theme';
import { EXPENSE_TYPE_LABELS } from '../constants/types';
import { formatCurrency, formatNumber } from '../utils/calculations';

/**
 * Componente de Planilha e Formulário de Abastecimentos/Lançamentos (US01 / UC01 — Caso de Uso Dependente).
 *
 * Estrutura de Dados:
 * - Lista cronológica `logs` (array de objetos de lançamento ordenados por data decrescente),
 *   estado controlado `form` (objeto de campos do modal) e dicionário `EXPENSE_TYPE_LABELS`.
 * - Motivo da escolha: O array `logs` integra-se nativamente ao `FlatList` com virtualização
 *   eficiente por `keyExtractor`, enquanto `form` agrupa os inputs em um único objeto de
 *   estado para cálculo instantâneo (`liveKmPerLiter`, `livePricePerLiter`, `liveCostPerKm`).
 * - Papel da estrutura: Mantém o histórico filtrável na tela e realiza a pré-computação em
 *   tempo real antes de delegar a persistência no SQLite.
 */
export function MaintenanceSpreadsheet({ logs, onAddLog, onDeleteLog }) {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    odometerKm: '',
    type: 'gas',
    description: '',
    totalCost: '',
    litersFuel: '',
    litersOilBought: '',
    litersOilUsed: '',
    kmSinceLastRefill: '',
  });

  const resetForm = () => {
    setForm({
      date: new Date().toISOString().split('T')[0],
      odometerKm: '',
      type: 'gas',
      description: '',
      totalCost: '',
      litersFuel: '',
      litersOilBought: '',
      litersOilUsed: '',
      kmSinceLastRefill: '',
    });
  };

  const handleOpenNewModal = (type = 'gas') => {
    resetForm();
    setForm((prev) => ({
      ...prev,
      type: type,
      description: type === 'gas' ? 'Abastecimento completo' : '',
    }));
    setModalVisible(true);
  };

  const litersNum = parseFloat(form.litersFuel) || 0;
  const tripNum = parseFloat(form.kmSinceLastRefill) || 0;
  const costNum = parseFloat(form.totalCost) || 0;

  const liveKmPerLiter = litersNum > 0 && tripNum > 0 ? tripNum / litersNum : null;
  const livePricePerLiter = litersNum > 0 && costNum > 0 ? costNum / litersNum : null;
  const liveCostPerKm = tripNum > 0 && costNum > 0 ? costNum / tripNum : null;

  /**
   * Valida e submete o formulário de abastecimento ou lançamento (US01 / UC01).
   *
   * Tratamento de Exceções / Validação de Entrada:
   * - Como a exceção é ativada: Disparada quando campos obrigatórios (`odometerKm`,
   *   `totalCost`) estão vazios, contêm valores não numéricos (`NaN`), são menores ou
   *   iguais a zero, ou quando litros informados em abastecimento são inválidos (`<= 0`).
   * - Como é tratada: Interrompe a submissão antes de invocar `onAddLog`, exibe feedback
   *   imediato ao motociclista via `Alert.alert` e preserva o formulário aberto para
   *   correção, impedindo gravação de dados corrompidos no SQLite.
   */
  const handleSubmit = async () => {
    const odoNum = parseFloat(form.odometerKm);
    const totalNum = parseFloat(form.totalCost);

    if (!form.odometerKm || !form.totalCost || Number.isNaN(odoNum) || Number.isNaN(totalNum) || odoNum <= 0 || totalNum <= 0) {
      Alert.alert('Erro', 'Informe valores numéricos maiores que zero para odômetro e custo total.');
      return;
    }

    const liters = form.litersFuel ? parseFloat(form.litersFuel) : null;
    if (form.type === 'gas' && form.litersFuel && (Number.isNaN(liters) || liters <= 0)) {
      Alert.alert('Erro', 'A quantidade de litros abastecidos deve ser maior que zero.');
      return;
    }

    const trip = form.kmSinceLastRefill ? parseFloat(form.kmSinceLastRefill) : null;
    if (trip !== null && (Number.isNaN(trip) || trip < 0)) {
      Alert.alert('Erro', 'O trip parcial não pode ser negativo.');
      return;
    }

    const kml = liters && trip && trip > 0 ? trip / liters : null;

    let desc = form.description;
    if (!desc && form.type === 'gas') {
      desc = `Abastecimento: ${liters ? liters + 'L' : ''} · ${trip ? trip + 'km' : ''} ${kml ? '(' + kml.toFixed(1) + ' km/L)' : ''}`;
    }

    const logData = {
      date: form.date,
      odometerKm: odoNum,
      type: form.type,
      description: desc || 'Lançamento',
      totalCost: totalNum,
      litersFuel: liters,
      litersOilBought: form.litersOilBought ? parseFloat(form.litersOilBought) : null,
      litersOilUsed: form.litersOilUsed ? parseFloat(form.litersOilUsed) : null,
      kmSinceLastRefill: trip,
      calculatedKmPerLiter: kml,
    };

    try {
      await onAddLog(logData);
      resetForm();
      setModalVisible(false);
    } catch (err) {
      Alert.alert('Erro ao salvar', 'Não foi possível registrar o lançamento no banco local.');
    }
  };

  const handleDelete = (id, description) => {
    Alert.alert(
      'Excluir lançamento',
      `Deseja excluir "${description}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => onDeleteLog(id) },
      ]
    );
  };

  const filterOptions = [
    { label: 'Todos', value: 'all' },
    { label: 'Gasolina', value: 'gas' },
    { label: 'Óleo e filtro', value: 'oil' },
    { label: 'Peças e pneus', value: 'brakes' },
    { label: 'Eventuais', value: 'eventual' },
  ];

  const filteredLogs = logs.filter((l) => {
    if (filterType === 'all') return true;
    if (filterType === 'gas') return l.type === 'gas';
    if (filterType === 'oil') return l.type === 'oil' || l.type === 'oil_filter';
    if (filterType === 'brakes') return l.type === 'brakes' || l.type === 'tire_rear' || l.type === 'tire_front' || l.type === 'chain';
    return l.type === 'eventual' || l.type === 'other';
  });

  const typeOptions = Object.entries(EXPENSE_TYPE_LABELS);

  return (
    <View style={styles.container}>
      {/* Ação principal de abastecimento */}
      <PressableScale onPress={() => handleOpenNewModal('gas')} style={styles.heroRefuelBtn}>
        <View style={styles.heroRefuelIconBox}>
          <Fuel size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.accent} />
        </View>
        <View style={styles.heroRefuelTextBox}>
          <Text style={styles.heroRefuelTitle}>Novo abastecimento</Text>
          <Text style={styles.heroRefuelSub}>Litros da bomba, trip parcial e valor pago</Text>
        </View>
        <Plus size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
      </PressableScale>

      <FilterChips
        options={filterOptions}
        selected={filterType}
        onSelect={setFilterType}
      />

      <FlatList
        data={filteredLogs}
        renderItem={({ item }) => <ExpenseCard item={item} onDelete={handleDelete} />}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="Nenhum lançamento encontrado"
            description="Registre um abastecimento ou despesa para acompanhar o histórico."
          />
        }
      />

      <FloatingActionButton
        onPress={() => handleOpenNewModal('gas')}
        label="Novo"
      />

      {/* Sheet de lançamento */}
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
                  {form.type === 'gas' ? 'Registrar abastecimento' : 'Novo lançamento'}
                </Text>
                <Text style={styles.modalSub}>
                  {form.type === 'gas' ? 'Litros, trip do painel e odômetro' : 'Despesa ou manutenção realizada'}
                </Text>
              </View>
              <PressableScale onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <X size={ICON.size} strokeWidth={ICON.strokeWidth} color={COLORS.textSecondary} />
              </PressableScale>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Tipo de registro</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.typeSelector}
                contentContainerStyle={styles.typeSelectorContent}
              >
                {typeOptions.map(([key, label]) => {
                  const active = form.type === key;
                  return (
                    <PressableScale
                      key={key}
                      hitSlop={4}
                      style={[styles.typeOption, active && styles.typeOptionActive]}
                      onPress={() => setForm({ ...form, type: key })}
                    >
                      <Text style={[styles.typeOptionText, active && styles.typeOptionTextActive]}>
                        {label}
                      </Text>
                    </PressableScale>
                  );
                })}
              </ScrollView>

              {form.type === 'gas' ? (
                <View>
                  <View style={styles.row}>
                    <View style={styles.halfWidth}>
                      <Input
                        label="Litros na bomba"
                        value={form.litersFuel}
                        onChangeText={(v) => setForm({ ...form, litersFuel: v })}
                        keyboardType="numeric"
                        placeholder="9.0"
                        suffix="L"
                      />
                    </View>
                    <View style={styles.halfWidth}>
                      <Input
                        label="Trip parcial"
                        value={form.kmSinceLastRefill}
                        onChangeText={(v) => setForm({ ...form, kmSinceLastRefill: v })}
                        keyboardType="numeric"
                        placeholder="270"
                        suffix="km"
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.halfWidth}>
                      <Input
                        label="Valor pago"
                        value={form.totalCost}
                        onChangeText={(v) => setForm({ ...form, totalCost: v })}
                        keyboardType="numeric"
                        placeholder="61.65"
                        prefix="R$"
                      />
                    </View>
                    <View style={styles.halfWidth}>
                      <Input
                        label="Odômetro"
                        value={form.odometerKm}
                        onChangeText={(v) => setForm({ ...form, odometerKm: v })}
                        keyboardType="numeric"
                        placeholder="12500"
                        suffix="km"
                      />
                    </View>
                  </View>

                  {(liveKmPerLiter || livePricePerLiter || liveCostPerKm) ? (
                    <View style={styles.liveCalculationBox}>
                      <Text style={styles.liveTitle}>Médias calculadas</Text>
                      <View style={styles.liveRow}>
                        {liveKmPerLiter ? (
                          <View style={styles.liveItem}>
                            <Text style={styles.liveLabel}>Consumo</Text>
                            <Text style={[styles.liveValue, TABULAR_NUMS, { color: COLORS.accent }]}>
                              {formatNumber(liveKmPerLiter, 1)} km/L
                            </Text>
                          </View>
                        ) : null}
                        {livePricePerLiter ? (
                          <View style={styles.liveItem}>
                            <Text style={styles.liveLabel}>Preço/L</Text>
                            <Text style={[styles.liveValue, TABULAR_NUMS]}>
                              {formatCurrency(livePricePerLiter)}
                            </Text>
                          </View>
                        ) : null}
                        {liveCostPerKm ? (
                          <View style={styles.liveItem}>
                            <Text style={styles.liveLabel}>Custo/km</Text>
                            <Text style={[styles.liveValue, TABULAR_NUMS]}>
                              {formatCurrency(liveCostPerKm)}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  ) : null}

                  <Input
                    label="Descrição (opcional)"
                    value={form.description}
                    onChangeText={(v) => setForm({ ...form, description: v })}
                    placeholder="Abastecimento completo"
                  />
                </View>
              ) : (
                <>
                  <Input
                    label="Data"
                    value={form.date}
                    onChangeText={(v) => setForm({ ...form, date: v })}
                    placeholder="AAAA-MM-DD"
                  />

                  <Input
                    label="Odômetro"
                    value={form.odometerKm}
                    onChangeText={(v) => setForm({ ...form, odometerKm: v })}
                    keyboardType="numeric"
                    placeholder="12500"
                    suffix="km"
                  />

                  <Input
                    label="Descrição"
                    value={form.description}
                    onChangeText={(v) => setForm({ ...form, description: v })}
                    placeholder="Descrição do serviço"
                  />

                  <Input
                    label="Custo total"
                    value={form.totalCost}
                    onChangeText={(v) => setForm({ ...form, totalCost: v })}
                    keyboardType="numeric"
                    placeholder="120.00"
                    prefix="R$"
                  />
                </>
              )}

              <View style={styles.modalActions}>
                <Button
                  title="Cancelar"
                  variant="secondary"
                  onPress={() => setModalVisible(false)}
                  style={styles.modalBtn}
                />
                <Button
                  title="Salvar lançamento"
                  variant="primary"
                  onPress={handleSubmit}
                  style={styles.modalBtn}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroRefuelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    marginBottom: SPACING.md,
  },
  heroRefuelIconBox: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  heroRefuelTextBox: {
    flex: 1,
  },
  heroRefuelTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  heroRefuelSub: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 96,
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
    maxHeight: '90%',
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
  modalSub: {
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
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  typeSelector: {
    marginBottom: SPACING.md,
    flexGrow: 0,
  },
  typeSelectorContent: {
    gap: SPACING.sm,
  },
  typeOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
  },
  typeOptionActive: {
    backgroundColor: COLORS.bgElevated,
    borderColor: COLORS.accentBorder,
  },
  typeOptionText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  typeOptionTextActive: {
    color: COLORS.accent,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfWidth: {
    flex: 1,
  },
  liveCalculationBox: {
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  liveTitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  liveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  liveItem: {
    flex: 1,
  },
  liveLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  liveValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    marginTop: 2,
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
