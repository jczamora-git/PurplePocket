import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';

export interface QuickActionTileProps {
  label: string;
  icon: React.ReactNode;
  tintBg: string;
  onPress: () => void;
}

export function QuickActionTile({
  label,
  icon,
  tintBg,
  onPress,
}: QuickActionTileProps) {
  const { colors, radii, spacing } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: tintBg,
            borderRadius: radii.pill,
            borderColor: colors.borderSubtle,
            borderWidth: 1,
          },
        ]}
      >
        {icon}
      </View>
      <AppText
        variant="captionMedium"
        tone="primary"
        style={{ marginTop: spacing.xs }}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
