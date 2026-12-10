import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  leftSlot,
  rightSlot,
}: ScreenHeaderProps) {
  const { colors, sizes, spacing } = useTheme();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: spacing.sm,
          paddingBottom: spacing.md,
        },
      ]}
    >
      <View style={styles.left}>
        {onBack ? (
          <IconButton
            accessibilityLabel="Go back"
            variant="surface"
            onPress={onBack}
            style={{ marginRight: spacing.sm }}
            icon={<ArrowLeft size={sizes.iconMd} color={colors.textPrimary} />}
          />
        ) : null}
        {leftSlot ? <View style={{ marginRight: spacing.sm }}>{leftSlot}</View> : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="h1" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      {rightSlot ? <View style={styles.right}>{rightSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 12,
  },
});
