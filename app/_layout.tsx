import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../global.css';
import { QuickAddManager } from '../src/components/quick-add/QuickAddManager';
import { useFinanceStore } from '../src/stores/useFinanceStore';
import { ThemeProvider, useTheme } from '../src/theme';

function RootNavigator() {
  const { isDark, colors } = useTheme();
  const hydrateWallets = useFinanceStore((s) => s.hydrateWallets);

  useEffect(() => {
    hydrateWallets().catch(() => {});
  }, [hydrateWallets]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/showcase" options={{ animation: 'slide_from_right' }} />
      </Stack>
      <QuickAddManager />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
