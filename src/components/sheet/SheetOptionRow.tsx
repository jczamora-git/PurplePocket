import { Check, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';

export interface SheetOptionRowProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  selected?: boolean;
  showChevron?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}

export function SheetOptionRow({
  title,
  subtitle,
  leading,
  selected = false,
  showChevron = false,
  onPress,
  accessibilityLabel,
}: SheetOptionRowProps) {
  const { colors, radii, sizes, spacing } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm + 3,
          backgroundColor: selected
            ? colors.primarySoft
            : pressed
            ? colors.surfaceSubtle
            : colors.background,
          borderWidth: 1,
          borderColor: selected ? colors.primary : colors.borderSubtle,
        },
      ]}
    >
      {leading ? <View style={{ marginRight: spacing.md }}>{leading}</View> : null}
      <View style={styles.textCol}>
        <AppText variant={selected ? 'bodySemiBold' : 'bodyMedium'} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {selected ? (
        <Check size={sizes.iconSm} color={colors.primary} />
      ) : showChevron ? (
        <ChevronRight size={sizes.iconSm} color={colors.textSubtle} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
});
