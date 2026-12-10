import { ArrowDownRight, ArrowUpRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { PeriodOverviewMetrics } from '../../utils/analytics';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface QuickOverviewGridProps {
  metrics: PeriodOverviewMetrics;
}

function DeltaPill({
  pct,
  invertColor = false,
}: {
  pct: number | null;
  invertColor?: boolean;
}) {
  const { colors, radii } = useTheme();
  if (pct === null) return null;

  const isPositive = pct >= 0;
  const good = invertColor ? !isPositive : isPositive;
  const fg = good ? colors.income : colors.expense;
  const bg = good ? colors.incomeSoft : colors.expenseSoft;
  const Icon = isPositive ? ArrowUpRight : ArrowDownRight;

  return (
    <View style={[styles.deltaPill, { backgroundColor: bg, borderRadius: radii.pill }]}>
      <Icon size={10} color={fg} />
      <AppText variant="label" style={{ color: fg, fontSize: 10, marginLeft: 1 }}>
        {Math.abs(pct)}%
      </AppText>
    </View>
  );
}

export function QuickOverviewGrid({ metrics }: QuickOverviewGridProps) {
  const { colors, radii, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View
          style={[
            styles.cell,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            Income
          </AppText>
          <View style={styles.valueRow}>
            <CurrencyText
              amount={metrics.income}
              compact
              variant="h3"
              style={{ flex: 1, minWidth: 0 }}
            />
            <DeltaPill pct={metrics.incomeChangePct} />
          </View>
        </View>

        <View
          style={[
            styles.cell,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            Expenses
          </AppText>
          <View style={styles.valueRow}>
            <CurrencyText
              amount={metrics.expenses}
              compact
              variant="h3"
              style={{ flex: 1, minWidth: 0 }}
            />
            <DeltaPill pct={metrics.expenseChangePct} invertColor />
          </View>
        </View>
      </View>

      <View style={[styles.row, { gap: spacing.sm }]}>
        <View
          style={[
            styles.cell,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            Transactions
          </AppText>
          <View style={styles.valueRow}>
            <AppText variant="h3" style={{ flex: 1, minWidth: 0 }}>
              {metrics.count}
            </AppText>
            <AppText variant="caption" tone="subtle">
              entries
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.cell,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            Net Flow
          </AppText>
          <View style={styles.valueRow}>
            <CurrencyText
              amount={metrics.net}
              showSign
              compact
              toneBySign
              variant="h3"
              style={{ flex: 1, minWidth: 0 }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 6,
  },
  deltaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexShrink: 0,
  },
});
