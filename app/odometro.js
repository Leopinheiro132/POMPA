import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert } from 'react-native';
import { Pause, Smartphone, MapPin, Edit3 } from 'lucide-react-native';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PressableScale } from '../components/ui/PressableScale';
import { useConfig } from '../hooks/useConfig';
import { saveOdometerReading, getOdometerReadings } from '../services/database';
import { formatNumber } from '../utils/calculations';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../constants/theme';

export default function OdometroScreen() {
  const { config, updateConfig } = useConfig();
  const [manualKm, setManualKm] = useState('');
  const [readings, setReadings] = useState([]);

  useEffect(() => {
    loadReadings();
  }, []);

  const loadReadings = async () => {
    try {
      const data = await getOdometerReadings(30);
      setReadings(data);
    } catch (err) {
      console.error('Erro ao carregar leituras:', err);
    }
  };

  const handleManualInput = async () => {
    const km = parseFloat(manualKm);
    if (Number.isNaN(km) || km <= 0) {
      Alert.alert('Valor inválido', 'Insira um valor de quilometragem maior que zero.');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    await saveOdometerReading(today, 0, km, 'manual');
    await updateConfig({ currentOdometer: km });
    await loadReadings();

    Alert.alert('Odômetro atualizado', `Leitura registrada: ${formatNumber(km, 0)} km`);
    setManualKm('');
  };

  const trackingMode = config?.trackingMode || 'off';

  const getModeDescription = (mode) => {
    switch (mode) {
      case 'accelerometer':
        return 'Estima distância pelo acelerômetro com menor consumo de bateria. Limiar padrão de 12 km/h.';
      case 'gps':
        return 'Registra distância com maior precisão via GPS, com maior uso de bateria.';
      default:
        return 'Rastreamento automático desligado. Atualize o odômetro manualmente após o uso.';
    }
  };

  const getSourceIcon = (source) => {
    if (source === 'gps') return MapPin;
    if (source === 'accelerometer') return Smartphone;
    return Edit3;
  };

  if (!config) return null;

  const modeOptions = [
    { mode: 'off', label: 'Desligado', icon: Pause },
    { mode: 'accelerometer', label: 'Acelerômetro', icon: Smartphone },
    { mode: 'gps', label: 'GPS', icon: MapPin },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.mainCard}>
        <Text style={styles.odometerLabel}>Odômetro atual</Text>
        <View style={styles.odometerDisplay}>
          <Text style={[styles.odometerValue, TABULAR_NUMS]}>
            {formatNumber(config.currentOdometer, 0)}
          </Text>
          <Text style={styles.odometerUnit}>km</Text>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Atualização manual</Text>
        <Text style={styles.sectionSubtitle}>
          Informe a leitura exibida no painel da moto
        </Text>

        <View style={styles.manualRow}>
          <View style={styles.manualInputCol}>
            <Input
              value={manualKm}
              onChangeText={setManualKm}
              keyboardType="numeric"
              placeholder="13200"
              suffix="km"
              style={styles.noBottomMargin}
            />
          </View>
          <Button
            title="Salvar"
            variant="primary"
            size="md"
            onPress={handleManualInput}
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Modo de rastreamento</Text>
        <Text style={styles.sectionSubtitle}>
          {getModeDescription(trackingMode)}
        </Text>

        <View style={styles.modeOptions}>
          {modeOptions.map((option) => {
            const Icon = option.icon;
            const isActive = trackingMode === option.mode;
            return (
              <PressableScale
                key={option.mode}
                onPress={async () => {
                  await updateConfig({ trackingMode: option.mode });
                }}
                style={[styles.modeOption, isActive && styles.modeOptionActive]}
              >
                <Icon
                  size={ICON.size}
                  strokeWidth={ICON.strokeWidth}
                  color={isActive ? COLORS.accent : COLORS.textSecondary}
                />
                <Text style={[styles.modeLabel, isActive && styles.modeLabelActive]}>
                  {option.label}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        {trackingMode === 'accelerometer' ? (
          <View style={styles.thresholdConfig}>
            <Input
              label="Velocidade mínima (km/h)"
              value={String(config.accelerometerThresholdKmh || 12)}
              onChangeText={(v) => {
                const num = parseFloat(v) || 12;
                updateConfig({ accelerometerThresholdKmh: num });
              }}
              keyboardType="numeric"
              suffix="km/h"
            />
            <Text style={styles.thresholdHint}>
              Passa a contabilizar distância quando a velocidade estimada supera esse limiar
            </Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Histórico de leituras</Text>

        {readings.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma leitura registrada</Text>
        ) : (
          readings.slice(0, 10).map((reading, index) => {
            const SourceIcon = getSourceIcon(reading.source);
            return (
              <View
                key={`${reading.date}-${index}`}
                style={[
                  styles.readingItem,
                  index === Math.min(readings.length, 10) - 1 && styles.readingItemLast,
                ]}
              >
                <Text style={[styles.readingDate, TABULAR_NUMS]}>{reading.date}</Text>
                <View style={styles.readingSourceBox}>
                  <SourceIcon size={14} strokeWidth={ICON.strokeWidth} color={COLORS.textMuted} />
                </View>
                <Text style={[styles.readingKm, TABULAR_NUMS]}>
                  {formatNumber(reading.km_manual || reading.km_estimated, 0)} km
                </Text>
              </View>
            );
          })
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxxl * 2,
  },
  mainCard: {
    paddingVertical: SPACING.xl,
  },
  odometerLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.xs,
  },
  odometerDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.sm,
  },
  odometerValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.display,
    fontWeight: '500',
    letterSpacing: -0.8,
  },
  odometerUnit: {
    color: COLORS.accent,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  sectionSubtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  manualInputCol: {
    flex: 1,
  },
  noBottomMargin: {
    marginBottom: 0,
  },
  modeOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    minHeight: 68,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgInput,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modeOptionActive: {
    borderColor: COLORS.accentBorder,
    backgroundColor: COLORS.bgElevated,
  },
  modeLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: '400',
  },
  modeLabelActive: {
    color: COLORS.accent,
    fontWeight: '500',
  },
  thresholdConfig: {
    marginTop: SPACING.lg,
  },
  thresholdHint: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    lineHeight: 18,
  },
  readingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  readingItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  readingDate: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    flex: 1,
  },
  readingSourceBox: {
    width: 28,
    alignItems: 'center',
  },
  readingKm: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    minWidth: 80,
    textAlign: 'right',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    paddingVertical: SPACING.md,
  },
});
