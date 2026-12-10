import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function Switch({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel = 'Toggle switch',
}: SwitchProps) {
  const { colors, radii } = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      hitSlop={6}
      style={[
        styles.track,
        {
          borderRadius: radii.pill,
          backgroundColor: value ? colors.primary : colors.switchTrackOff,
          opacity: disabled ? 0.5 : 1,
          justifyContent: 'center',
          paddingHorizontal: 3,
        },
      ]}
    >
      <View
        style={[
          styles.thumb,
          {
            borderRadius: radii.pill,
            backgroundColor: colors.surface,
            alignSelf: value ? 'flex-end' : 'flex-start',
          },
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 48,
    height: 28,
  },
  thumb: {
    width: 22,
    height: 22,
  },
});
