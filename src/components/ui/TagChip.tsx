import { Hash, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface TagChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  style?: ViewStyle;
}

export function TagChip({
  label,
  selected = false,
  onPress,
  onRemove,
  style,
}: TagChipProps) {
  const { colors, radii, spacing } = useTheme();

  const content = (
    <View
      style={[
        styles.tag,
        {
          borderRadius: radii.pill,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: 4,
          backgroundColor: selected ? colors.primarySoft : colors.surfaceSubtle,
          borderColor: selected ? colors.primary : colors.borderSubtle,
          borderWidth: 1,
        },
        style,
      ]}
    >
      <Hash size={11} color={selected ? colors.primary : colors.textMuted} />
      <AppText
        variant="caption"
        tone={selected ? 'primary' : 'muted'}
        style={{ marginLeft: 3 }}
      >
        {label}
      </AppText>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={6}
          style={{ marginLeft: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label}`}
        >
          <X size={12} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
