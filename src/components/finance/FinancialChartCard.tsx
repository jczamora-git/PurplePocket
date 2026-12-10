import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';

export interface FinancialChartCardProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function FinancialChartCard({
  title,
  subtitle,
  rightSlot,
  children,
  style,
}: FinancialChartCardProps) {
  const { spacing } = useTheme();

  return (
    <AppCard variant="elevated" padding="md" style={style}>
      <View style={[styles.header, { marginBottom: spacing.md }]}>
        <View style={{ flex: 1, marginRight: spacing.sm }}>
          <AppText variant="h3">{title}</AppText>
          {subtitle ? (
            <AppText variant="caption" tone="muted" style={{ marginTop: 2 }}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {rightSlot}
      </View>
      {children}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
});
