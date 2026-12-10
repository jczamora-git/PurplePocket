import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import {
  ANIMATION,
  DARK_COLORS,
  LIGHT_COLORS,
  RADII,
  ResolvedTheme,
  SHADOWS,
  SIZES,
  SPACING,
  ThemeColors,
  ThemeMode,
  TYPOGRAPHY,
  Z_INDEX,
} from '../theme/tokens';

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof SPACING;
  radii: typeof RADII;
  typography: typeof TYPOGRAPHY;
  shadows: typeof SHADOWS;
  sizes: typeof SIZES;
  animation: typeof ANIMATION;
  zIndex: typeof Z_INDEX;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const mode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);

  const resolvedTheme: ResolvedTheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      colors: resolvedTheme === 'dark' ? DARK_COLORS : LIGHT_COLORS,
      spacing: SPACING,
      radii: RADII,
      typography: TYPOGRAPHY,
      shadows: SHADOWS,
      sizes: SIZES,
      animation: ANIMATION,
      zIndex: Z_INDEX,
      setThemeMode,
    }),
    [mode, resolvedTheme, setThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
