import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { MoneyStatus } from '../../types/finance';
import { AppText } from './AppText';

export type BadgeTone =
  | 'neutral'
  | 'brand'
  | 'income'
  | 'expense'
  | 'transfer'
  | 'warning';

export interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: ViewStyle;
}

export function getToneForMoneyStatus(status: MoneyStatus): {
  label: string;
  tone: BadgeTone;
} {
  switch (status) {
    case 'received':
    case 'paid':
      return {
        label: status === 'received' ? 'Received' : 'Paid',
        tone: 'income',
      };
    case 'partially_received':
      return { label: 'Partially Received', tone: 'transfer' };
    case 'overdue':
      return { label: 'Overdue', tone: 'expense' };
    case 'upcoming':
      return { label: 'Upcoming', tone: 'warning' };
    case 'pending':
    default:
      return { label: 'Pending', tone: 'warning' };
  }
}

export function StatusBadge({ label, tone = 'neutral', style }: StatusBadgeProps) {
  const { colors, radii, spacing } = useTheme();

  const palette: Record<BadgeTone, { bg: string; fg: string }> = {
    neutral: { bg: colors.surfaceSubtle, fg: colors.textMuted },
    brand: { bg: colors.primarySoft, fg: colors.primary },
    income: { bg: colors.incomeSoft, fg: colors.income },
    expense: { bg: colors.expenseSoft, fg: colors.expense },
    transfer: { bg: colors.transferSoft, fg: colors.transfer },
    warning: { bg: colors.warningSoft, fg: colors.warning },
  };

  return (
    <View
      style={[
        styles.badge,
        {
          borderRadius: radii.pill,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: 3,
          backgroundColor: palette[tone].bg,
        },
        style,
      ]}
    >
      <AppText variant="label" numberOfLines={1} style={{ color: palette[tone].fg }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
