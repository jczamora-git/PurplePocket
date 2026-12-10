import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';

export interface SheetFormContainerProps {
  children: React.ReactNode;
}

export function SheetFormContainer({ children }: SheetFormContainerProps) {
  const { spacing } = useTheme();

  return <View style={[styles.container, { gap: spacing.md }]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 6,
  },
});
