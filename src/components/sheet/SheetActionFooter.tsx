import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';

export interface SheetActionFooterProps {
  children: React.ReactNode;
}

export function SheetActionFooter({ children }: SheetActionFooterProps) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[
        styles.footer,
        {
          paddingTop: spacing.md,
          marginTop: spacing.sm,
          borderTopColor: colors.divider,
          gap: spacing.sm,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
