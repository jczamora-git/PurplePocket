import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

export type CardVariant = 'elevated' | 'outlined' | 'subtle' | 'tinted';

export interface AppCardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AppCard({
  children,
  variant = 'elevated',
  padding = 'md',
  onPress,
  style,
  accessibilityLabel,
}: AppCardProps) {
  const { colors, radii, shadows, spacing, isDark } = useTheme();

  const pad =
    padding === 'none'
      ? 0
      : padding === 'sm'
      ? spacing.md
      : padding === 'lg'
      ? spacing.xl
      : spacing.cardPadding;

  const variantStyle: ViewStyle = {
    elevated: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      ...(isDark ? shadows.none : shadows.card),
    },
    outlined: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    subtle: {
      backgroundColor: colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    tinted: {
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
  }[variant];

  const baseStyle: ViewStyle = {
    borderRadius: radii.lg,
    padding: pad,
    ...variantStyle,
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          baseStyle,
          pressed ? styles.pressed : null,
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[baseStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.992 }],
  },
});
