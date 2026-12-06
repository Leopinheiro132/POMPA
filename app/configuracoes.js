import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert, Switch } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Download, Upload, RotateCcw } from 'lucide-react-native';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useConfig } from '../hooks/useConfig';
import { exportAllData, importData } from '../services/database';
import { scheduleAllNotifications, cancelAllNotifications } from '../services/notifications';
import { COLORS, SPACING, FONT_SIZE, ICON } from '../constants/theme';

export default function ConfiguracoesScreen() {
  const { config, updateConfig, resetConfig } = useConfig();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  if (!config) return null;

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const jsonString = JSON.stringify(data, null, 2);
      const fileName = `controle_gastos_moto_${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, jsonString);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Exportar backup',
        });
      }

      Alert.alert('Backup exportado', 'Arquivo salvo com sucesso.');
    } catch (err) {
      console.error('Erro ao exportar:', err);
      Alert.alert('Erro', 'Não foi possível exportar os dados.');
    }
  };

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
      });

      if (result.canceled) return;

      const fileUri = result.assets[0].uri;
      const jsonString = await FileSystem.readAsStringAsync(fileUri);
      const data = JSON.parse(jsonString);

      Alert.alert(
        'Importar backup',
        'Isso substituirá todos os dados atuais. Deseja continuar?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Importar',
            style: 'destructive',
            onPress: async () => {
              await importData(data);
              Alert.alert('Backup restaurado', 'Dados importados. Reinicie o aplicativo.');
            },
          },
        ]
      );
    } catch (err) {
      console.error('Erro ao importar:', err);
      Alert.alert('Erro', 'Arquivo inválido ou corrompido.');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Restaurar padrões',
      'Deseja restaurar todas as configurações para o padrão da NS 200?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          style: 'destructive',
          onPress: async () => {
            await resetConfig();
            Alert.alert('Padrões restaurados', 'Configurações redefinidas.');
          },
        },
      ]
    );
  };

  const handleToggleNotifications = async (enabled) => {
    setNotificationsEnabled(enabled);
    if (enabled) {
      await scheduleAllNotifications(config);
      Alert.alert('Notificações ativadas', 'Os avisos de manutenção estão ativos.');
    } else {
      await cancelAllNotifications();
      Alert.alert('Notificações desativadas', 'Os avisos foram cancelados.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Card>
        <Text style={styles.sectionTitle}>Dados da moto</Text>

        <Input
          label="Nome da moto"
          value={config.motoName}
          onChangeText={(v) => updateConfig({ motoName: v })}
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Gasolina"
              value={String(config.fuelPrice)}
              onChangeText={(v) => updateConfig({ fuelPrice: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
              suffix="/L"
              style={styles.noBottomMargin}
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Consumo médio"
              value={String(config.fuelEfficiency)}
              onChangeText={(v) => updateConfig({ fuelEfficiency: parseFloat(v) || 1 })}
              keyboardType="numeric"
              suffix="km/L"
              style={styles.noBottomMargin}
            />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Preços de peças e serviços</Text>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Óleo (litro)"
              value={String(config.oilPricePerLiter)}
              onChangeText={(v) => updateConfig({ oilPricePerLiter: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Filtro de óleo"
              value={String(config.oilFilterPrice)}
              onChangeText={(v) => updateConfig({ oilFilterPrice: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Pneu traseiro"
              value={String(config.pneuTraseiroPrice)}
              onChangeText={(v) => updateConfig({ pneuTraseiroPrice: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Pneu dianteiro"
              value={String(config.pneuDianteiroPrice)}
              onChangeText={(v) => updateConfig({ pneuDianteiroPrice: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Pastilhas e pinças"
              value={String(config.pastilhasPincasCost)}
              onChangeText={(v) => updateConfig({ pastilhasPincasCost: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Kit relação"
              value={String(config.relacaoCost)}
              onChangeText={(v) => updateConfig({ relacaoCost: parseFloat(v) || 0 })}
              keyboardType="numeric"
              prefix="R$"
            />
          </View>
        </View>

        <Input
          label="Revisão periódica (5.000 km)"
          value={String(config.periodicRevisionAverageCost)}
          onChangeText={(v) => updateConfig({ periodicRevisionAverageCost: parseFloat(v) || 0 })}
          keyboardType="numeric"
          prefix="R$"
          style={styles.noBottomMargin}
        />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Intervalos de troca</Text>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Óleo"
              value={String(config.oilChangeIntervalKm)}
              onChangeText={(v) => updateConfig({ oilChangeIntervalKm: parseFloat(v) || 2500 })}
              keyboardType="numeric"
              suffix="km"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Filtro de óleo"
              value={String(config.oilFilterIntervalKm)}
              onChangeText={(v) => updateConfig({ oilFilterIntervalKm: parseFloat(v) || 5000 })}
              keyboardType="numeric"
              suffix="km"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Pneu traseiro"
              value={String(config.pneuTraseiroLifespanKm)}
              onChangeText={(v) => updateConfig({ pneuTraseiroLifespanKm: parseFloat(v) || 12000 })}
              keyboardType="numeric"
              suffix="km"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Pneu dianteiro"
              value={String(config.pneuDianteiroLifespanKm)}
              onChangeText={(v) => updateConfig({ pneuDianteiroLifespanKm: parseFloat(v) || 18000 })}
              keyboardType="numeric"
              suffix="km"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Pastilhas"
              value={String(config.pastilhasLifespanKm)}
              onChangeText={(v) => updateConfig({ pastilhasLifespanKm: parseFloat(v) || 10000 })}
              keyboardType="numeric"
              suffix="km"
              style={styles.noBottomMargin}
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Kit relação"
              value={String(config.relacaoLifespanKm)}
              onChangeText={(v) => updateConfig({ relacaoLifespanKm: parseFloat(v) || 15000 })}
              keyboardType="numeric"
              suffix="km"
              style={styles.noBottomMargin}
            />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Preferências</Text>

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Notificações</Text>
            <Text style={styles.toggleDesc}>Avisos de troca, fechamento mensal e odômetro</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: COLORS.bgElevated, true: COLORS.accent }}
            thumbColor={COLORS.textPrimary}
          />
        </View>

        <View style={[styles.toggleRow, styles.toggleRowLast]}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Busca automática de preços</Text>
            <Text style={styles.toggleDesc}>Atualizar cotações no Wi-Fi quando o cache expirar</Text>
          </View>
          <Switch
            value={config.autoSearchPricesOnWifi}
            onValueChange={(v) => updateConfig({ autoSearchPricesOnWifi: v })}
            trackColor={{ false: COLORS.bgElevated, true: COLORS.accent }}
            thumbColor={COLORS.textPrimary}
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Backup de dados</Text>

        <View style={styles.actionsStack}>
          <Button
            title="Exportar backup (JSON)"
            variant="primary"
            size="lg"
            icon={<Download size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textDark} />}
            onPress={handleExport}
          />

          <Button
            title="Importar backup"
            variant="outline"
            size="lg"
            icon={<Upload size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textPrimary} />}
            onPress={handleImport}
          />

          <Button
            title="Restaurar padrões"
            variant="danger"
            size="lg"
            icon={<RotateCcw size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.danger} />}
            onPress={handleReset}
          />
        </View>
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
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfWidth: {
    flex: 1,
  },
  noBottomMargin: {
    marginBottom: 0,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  toggleRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  toggleInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  toggleLabel: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '400',
  },
  toggleDesc: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  actionsStack: {
    gap: SPACING.sm,
  },
});
