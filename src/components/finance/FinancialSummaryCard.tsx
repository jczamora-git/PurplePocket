import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface FinancialSummaryCardProps {
  income: number;
  expenses: number;
  periodLabel?: string;
}

export function FinancialSummaryCard({
  income,
  expenses,
  periodLabel = 'This Month',
}: FinancialSummaryCardProps) {
  const { colors, radii, spacing } = useTheme();
  const net = income - expenses;

  return (
    <AppCard variant="outlined" padding="md">
      <View style={styles.header}>
        <AppText variant="captionMedium" tone="muted">
          {periodLabel} Cash Flow
        </AppText>
        <View style={styles.netRow}>
          <AppText variant="caption" tone="muted">
            Net{' '}
          </AppText>
          <CurrencyText amount={net} showSign toneBySign variant="captionMedium" />
        </View>
      </View>

      <View
        style={[
          styles.grid,
          {
            marginTop: spacing.md,
            paddingTop: spacing.md,
            borderTopColor: colors.divider,
            borderTopWidth: StyleSheet.hairlineWidth,
          },
        ]}
      >
        <View style={styles.box}>
          <View style={styles.boxTop}>
            <ArrowDownLeft size={14} color={colors.income} />
            <AppText variant="caption" tone="muted" style={{ marginLeft: 4 }}>
              Income
            </AppText>
          </View>
          <CurrencyText
            amount={income}
            tone="income"
            variant="h3"
            style={{ marginTop: 4 }}
          />
        </View>

        <View
          style={[
            styles.vDivider,
            { backgroundColor: colors.divider, marginHorizontal: spacing.md },
          ]}
        />

        <View style={styles.box}>
          <View style={styles.boxTop}>
            <ArrowUpRight size={14} color={colors.expense} />
            <AppText variant="caption" tone="muted" style={{ marginLeft: 4 }}>
              Expenses
            </AppText>
          </View>
          <CurrencyText
            amount={expenses}
            tone="expense"
            variant="h3"
            style={{ marginTop: 4 }}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  netRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  grid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    flex: 1,
    minWidth: 0,
  },
  vDivider: {
    width: StyleSheet.hairlineWidth,
    height: 34,
  },
  boxTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
