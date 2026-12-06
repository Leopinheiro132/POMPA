import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { MaintenanceSpreadsheet } from '../../components/MaintenanceSpreadsheet';
import { useConfig } from '../../hooks/useConfig';
import { useLogs } from '../../hooks/useLogs';
import { COLORS, SPACING } from '../../constants/theme';

/**
 * Tela de Planilha de Lançamentos e Abastecimento (US01 / UC01 — Caso de Uso Dependente).
 *
 * Orquestra o fluxo dependente de abastecimento: grava o registro em `expense_logs`,
 * atualiza o odômetro global (`UC05`) quando a nova leitura for superior e, em trocas de
 * óleo, atualiza o estoque da garagem (`UC04`).
 */
export default function LancamentosScreen() {
  const { config, updateConfig } = useConfig();
  const { logs, addLog, deleteLog } = useLogs();

  /**
   * Persiste um novo lançamento e propaga os efeitos dependentes em `config`.
   *
   * Tratamento de Exceções:
   * - Como a exceção é ativada: Caso a gravação no SQLite (`addLog` ou `updateConfig`)
   *   falhe por banco não inicializado ou erro de I/O local.
   * - Como é tratada: Envolve as operações assíncronas em `try/catch`, registra o erro no
   *   console, notifica o usuário via `Alert.alert` e relança para que o formulário não
   *   seja limpo nem fechado indevidamente.
   */
  const handleAddLog = async (logData) => {
    try {
      await addLog(logData);

      // Atualizar odômetro se o novo log tem km maior (dependência UC01 -> UC05)
      if (config && logData.odometerKm > config.currentOdometer) {
        await updateConfig({ currentOdometer: logData.odometerKm });
      }

      // Se for troca de óleo, atualizar estoque (dependência/extensão UC02 -> UC04)
      if (logData.type === 'oil' && config) {
        const bought = logData.litersOilBought || 2;
        const used = logData.litersOilUsed || 1.2;
        const leftover = Math.max(0, bought - used);
        await updateConfig({
          garageOilStockLiters: config.garageOilStockLiters + leftover,
          lastChangedKmMap: {
            ...config.lastChangedKmMap,
            oil: logData.odometerKm,
          },
        });
      }
    } catch (err) {
      console.error('Erro ao registrar lançamento/abastecimento:', err);
      Alert.alert('Erro de Persistência', 'Falha ao salvar o lançamento no banco SQLite.');
      throw err;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <MaintenanceSpreadsheet
          logs={logs}
          onAddLog={handleAddLog}
          onDeleteLog={deleteLog}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
});
