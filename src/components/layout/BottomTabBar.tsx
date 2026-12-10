import {
  BookOpen,
  Home,
  PieChart,
  Target,
  Wallet,
} from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';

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

export interface CustomBottomTabBarProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  descriptors: Record<string, TabDescriptor>;
  emitter: {
    emit: (options: {
      type: 'tabPress' | 'tabLongPress';
      target?: string;
      canPreventDefault?: boolean;
    }) => { defaultPrevented?: boolean } | unknown;
  };
  navigateToTab: (routeKey: string) => void;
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

export function BottomTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: CustomBottomTabBarProps) {
  const { colors, radii, sizes, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.tabBarBorder,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 8),
          paddingTop: spacing.xs + 2,
          paddingHorizontal: spacing.sm,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? String(options.tabBarLabel)
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;
        const Icon = TAB_ICONS[route.name] ?? Home;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          }) as { defaultPrevented?: boolean } | undefined;
          if (!isFocused && !event?.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const onLongPress = () => {
          emitter.emit({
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
            style={styles.tabItem}
          >
            <View
              style={[
                styles.pill,
                {
                  borderRadius: radii.pill,
                  backgroundColor: isFocused ? colors.primarySoft : 'transparent',
                },
              ]}
            >
              <Icon
                size={sizes.iconMd}
                color={isFocused ? colors.primary : colors.textMuted}
                strokeWidth={isFocused ? 2.3 : 1.8}
              />
            </View>
            <AppText
              variant="label"
              tone={isFocused ? 'primary' : 'muted'}
              style={{ marginTop: 2, fontSize: 11 }}
              numberOfLines={1}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
