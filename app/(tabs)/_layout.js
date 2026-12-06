import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, FileSpreadsheet, Droplets, Shield, ShoppingBag } from 'lucide-react-native';
import { COLORS, FONT_SIZE, ICON, SPACING } from '../../constants/theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, SPACING.sm);

  return (
    <Tabs
      screenOptions={{
        animation: 'none',
        headerStyle: {
          backgroundColor: COLORS.bg,
          borderBottomColor: COLORS.border,
          borderBottomWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: {
          fontWeight: '500',
          fontSize: FONT_SIZE.lg,
        },
        tabBarStyle: {
          backgroundColor: COLORS.bgCard,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          elevation: 0,
          height: 52 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: SPACING.xs,
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Painel',
          headerTitle: 'POMPA',
          tabBarIcon: ({ color }) => (
            <LayoutDashboard size={ICON.size} strokeWidth={ICON.strokeWidth} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="lancamentos"
        options={{
          title: 'Lançamentos',
          headerTitle: 'Lançamentos',
          tabBarIcon: ({ color }) => (
            <FileSpreadsheet size={ICON.size} strokeWidth={ICON.strokeWidth} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="oleo-desgaste"
        options={{
          title: 'Óleo e peças',
          headerTitle: 'Óleo e desgaste',
          tabBarIcon: ({ color }) => (
            <Droplets size={ICON.size} strokeWidth={ICON.strokeWidth} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="imprevistos"
        options={{
          title: 'Reserva',
          headerTitle: 'Reserva e eventuais',
          tabBarIcon: ({ color }) => (
            <Shield size={ICON.size} strokeWidth={ICON.strokeWidth} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="precos"
        options={{
          title: 'Mercado',
          headerTitle: 'Cotações de peças',
          tabBarIcon: ({ color }) => (
            <ShoppingBag size={ICON.size} strokeWidth={ICON.strokeWidth} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
