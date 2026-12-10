import { ArrowLeft, X } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';

export interface SheetHeaderProps {
  title?: string;
  subtitle?: string;
  canGoBack?: boolean;
  onBack?: () => void;
  onClose: () => void;
}

export function SheetHeader({
  title,
  subtitle,
  canGoBack = false,
  onBack,
  onClose,
}: SheetHeaderProps) {
  const { colors, sizes, spacing } = useTheme();

  if (!title && !subtitle && !canGoBack) {
    return null;
  }

  return (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
          borderBottomColor: colors.divider,
        },
      ]}
    >
      {canGoBack && onBack ? (
        <IconButton
          accessibilityLabel="Back to previous step"
          onPress={onBack}
          size="sm"
          variant="subtle"
          style={{ marginRight: spacing.sm }}
          icon={<ArrowLeft size={sizes.iconSm} color={colors.textPrimary} />}
        />
      ) : null}

      <View style={styles.titleCol}>
        {title ? (
          <AppText variant="h2" numberOfLines={1}>
            {title}
          </AppText>
        ) : null}
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1} style={{ marginTop: 2 }}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      <IconButton
        accessibilityLabel="Close sheet"
        onPress={onClose}
        size="sm"
        icon={<X size={sizes.iconSm} color={colors.textMuted} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
});
