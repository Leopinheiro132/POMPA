import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';
import { AlertCircle } from 'lucide-react-native';
import { initDatabase } from '../services/database';
import { COLORS, FONT_SIZE, SPACING, ICON } from '../constants/theme';

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    async function setup() {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (err) {
        console.error('Erro ao inicializar banco:', err);
        setError(err.message);
      }
    }
    setup();
  }, []);

  if (error) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <StatusBar style="light" backgroundColor={COLORS.bg} />
        <View style={styles.loadingContainer}>
          <AlertCircle size={24} strokeWidth={ICON.strokeWidth} color={COLORS.danger} />
          <Text style={styles.errorText}>Erro ao inicializar: {error}</Text>
        </View>
      </GestureHandlerRootView>
    );
  }

  if (!dbReady) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <StatusBar style="light" backgroundColor={COLORS.bg} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={COLORS.accent} />
          <Text style={styles.loadingText}>Carregando dados</Text>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" backgroundColor={COLORS.bg} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.bg },
          animation: reducedMotion ? 'fade' : 'default',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="odometro"
          options={{
            headerShown: true,
            headerTitle: 'Odômetro',
            headerStyle: { backgroundColor: COLORS.bgCard },
            headerTintColor: COLORS.textPrimary,
            headerTitleStyle: { fontWeight: '500', fontSize: FONT_SIZE.lg },
            headerShadowVisible: false,
            presentation: 'modal',
            animation: reducedMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="configuracoes"
          options={{
            headerShown: true,
            headerTitle: 'Configurações',
            headerStyle: { backgroundColor: COLORS.bgCard },
            headerTintColor: COLORS.textPrimary,
            headerTitleStyle: { fontWeight: '500', fontSize: FONT_SIZE.lg },
            headerShadowVisible: false,
            presentation: 'modal',
            animation: reducedMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZE.md,
    textAlign: 'center',
  },
});
