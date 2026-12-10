import * as Haptics from 'expo-haptics';
import {
  BookOpen,
  Home,
  PieChart,
  Target,
  Wallet,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

interface TabRoute {
  key: string;
  name: string;
  params?: object;
}

interface TabDescriptor {
  options: {
    title?: string;
    tabBarLabel?: unknown;
    tabBarAccessibilityLabel?: string;
  };
}

export interface FloatingDockProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  descriptors: Record<string, TabDescriptor>;
  navigation?: {
    emit: (options: {
      type: 'tabPress' | 'tabLongPress';
      target?: string;
      canPreventDefault?: boolean;
    }) => { defaultPrevented?: boolean } | unknown;
    navigate: (name: string) => void;
  };
  emitter?: {
    emit: (options: {
      type: 'tabPress' | 'tabLongPress';
      target?: string;
      canPreventDefault?: boolean;
    }) => { defaultPrevented?: boolean } | unknown;
  };
  navigateToTab?: (routeKey: string) => void;
}

const TAB_ICONS: Record<
  string,
  React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>
> = {
  index: Home,
  journal: BookOpen,
  money: Wallet,
  plans: Target,
  insights: PieChart,
};

const TAB_ORDER = ['index', 'journal', 'money', 'plans', 'insights'];

export function FloatingDock({
  state,
  descriptors,
  navigation,
  emitter,
  navigateToTab,
}: FloatingDockProps) {
  const { colors, radii, shadows, sizes, spacing, zIndex } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) {
    return null;
  }

  const bottomOffset = Math.max(insets.bottom, 10) + 6;
  const pillWidth = Math.min(windowWidth - 32, 304);
  const eventEmitter = navigation ?? emitter;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.dockWrapper,
        {
          bottom: bottomOffset,
          paddingHorizontal: spacing.lg,
          zIndex: zIndex.dock,
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          shadows.floating,
          {
            width: pillWidth,
            height: sizes.dockHeight,
            borderRadius: radii.pill,
            backgroundColor: colors.dockBg,
            borderColor: colors.dockBorder,
          },
        ]}
      >
        {TAB_ORDER.map((routeName) => {
          const routeIndex = state.routes.findIndex((r) => r.name === routeName);
          if (routeIndex === -1) return null;
          const route = state.routes[routeIndex];
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? String(options.tabBarLabel)
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === routeIndex;
          const Icon = TAB_ICONS[route.name] ?? Home;

          const onPress = () => {
            if (Platform.OS !== 'web') {
              Haptics.selectionAsync().catch(() => {});
            }
            const event = eventEmitter?.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            }) as { defaultPrevented?: boolean } | undefined;
            if (!isFocused && !event?.defaultPrevented) {
              if (navigation) {
                navigation.navigate(route.name);
              } else if (navigateToTab) {
                navigateToTab(route.key);
              }
            }
          };

          const onLongPress = () => {
            eventEmitter?.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              onLongPress={onLongPress}
              hitSlop={4}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  borderRadius: radii.pill,
                  backgroundColor: isFocused ? colors.dockActiveBg : 'transparent',
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Icon
                size={sizes.iconMd}
                color={isFocused ? colors.dockIconActive : colors.dockIcon}
                strokeWidth={isFocused ? 2.4 : 1.9}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  iconBtn: {
    width: 46,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
