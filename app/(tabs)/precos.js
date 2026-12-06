import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { RefreshCw } from 'lucide-react-native';
import { Button } from '../../components/ui/Button';
import { PriceCard } from '../../components/ui/PriceCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { useConfig } from '../../hooks/useConfig';
import { getPriceWatchItems, getCachedPricesAll, savePrices, clearExpiredPrices } from '../../services/database';
import { searchMercadoLivre } from '../../services/priceScraper';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS, ICON, TABULAR_NUMS } from '../../constants/theme';

export default function PrecosScreen() {
  const { config } = useConfig();
  const [watchItems, setWatchItems] = useState([]);
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isWifi, setIsWifi] = useState(false);
  const [lastFetch, setLastFetch] = useState(null);

  useEffect(() => {
    loadData();
    checkNetwork();

    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsWifi(state.type === 'wifi');
    });
    return () => unsubscribe();
  }, []);

  const checkNetwork = async () => {
    const state = await NetInfo.fetch();
    setIsWifi(state.type === 'wifi');
  };

  const loadData = async () => {
    try {
      const items = await getPriceWatchItems();
      setWatchItems(items);

      const cached = await getCachedPricesAll();
      setPrices(cached);

      await clearExpiredPrices();

      if (cached.length > 0) {
        setLastFetch(cached[0].fetched_at);
      }
    } catch (err) {
      console.error('Erro ao carregar dados de preços:', err);
    }
  };

  const handleSearchAll = async () => {
    if (!isWifi) {
      Alert.alert(
        'Dados móveis',
        'Você está em dados móveis. A busca de cotações consome cerca de 50 KB. Deseja continuar?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Continuar', onPress: () => doSearch() },
        ]
      );
    } else {
      await doSearch();
    }
  };

  const doSearch = async () => {
    setLoading(true);
    try {
      let updatedCount = 0;
      for (const item of watchItems) {
        const results = await searchMercadoLivre(item.query);
        if (results && results.length > 0) {
          await savePrices(item.query, results);
          updatedCount++;
        }
      }
      await loadData();
      if (updatedCount > 0) {
        Alert.alert('Cotações atualizadas', 'Os preços do Mercado Livre foram atualizados.');
      } else {
        Alert.alert('Cotações carregadas', 'Nenhuma nova oferta encontrada no momento.');
      }
    } catch (err) {
      console.error('Erro na busca de preços:', err);
      Alert.alert('Erro', 'Não foi possível buscar as cotações.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: isWifi ? COLORS.success : COLORS.textMuted }]} />
        <Text style={styles.statusText}>
          {isWifi ? 'Conectado ao Wi-Fi' : 'Dados móveis · busca manual'}
        </Text>
        {lastFetch ? (
          <Text style={[styles.lastFetchText, TABULAR_NUMS]}>
            {new Date(lastFetch).toLocaleDateString('pt-BR')}
          </Text>
        ) : null}
      </View>

      <Button
        title={loading ? 'Buscando cotações...' : 'Atualizar cotações'}
        variant="primary"
        size="lg"
        loading={loading}
        icon={<RefreshCw size={ICON.sizeSm} strokeWidth={ICON.strokeWidth} color={COLORS.textDark} />}
        onPress={handleSearchAll}
        style={styles.searchButton}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Mercado Livre · {config?.motoName || 'Bajaj NS 200'}
        </Text>
        <Text style={[styles.sectionCount, TABULAR_NUMS]}>
          {prices.length} {prices.length === 1 ? 'item' : 'itens'}
        </Text>
      </View>

      {prices.map((item, index) => (
        <PriceCard key={item.id || index} item={item} onRefresh={doSearch} />
      ))}

      {prices.length === 0 && !loading ? (
        <EmptyState
          title="Nenhuma cotação carregada"
          description='Toque em "Atualizar cotações" para consultar ofertas de peças.'
        />
      ) : null}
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
    paddingBottom: SPACING.xxxl * 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: BORDER_RADIUS.full,
  },
  statusText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    flex: 1,
  },
  lastFetchText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  searchButton: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  sectionCount: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
});
