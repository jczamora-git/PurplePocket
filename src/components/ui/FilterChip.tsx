import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
}

export function FilterChip({
  label,
  selected = false,
  onPress,
  leftIcon,
  style,
}: FilterChipProps) {
  const { colors, radii, spacing } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          borderRadius: radii.pill,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs + 3,
          backgroundColor: selected ? colors.primarySoft : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          borderWidth: 1,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {leftIcon ? <>{leftIcon}</> : null}
      <AppText
        variant="captionMedium"
        tone={selected ? 'primary' : 'muted'}
        style={leftIcon ? { marginLeft: 5 } : undefined}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
