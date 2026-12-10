import { format, subDays } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Coffee,
  Home,
  Scale,
  ShoppingBag,
  Tag,
  Truck,
  Zap,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  CurrencyText,
  FinancialChartCard,
  FinancialSummaryCard,
  PeriodSelector,
  SpendingLineChart,
} from '../../components/finance';
import { AppScreen, ScreenHeader, SectionHeader } from '../../components/layout';
import {
  AppButton,
  AppCard,
  AppText,
  ConfirmDialog,
  StatusBadge,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { useTheme } from '../../theme';
import { FinancialPeriod } from '../../types/finance';
import {
  getPeriodOverview,
  getSpendingSeries,
  getTopExpenseCategories,
} from '../../utils/analytics';

function CategoryIcon({ name, color }: { name: string; color: string }) {
  const lower = name.toLowerCase();
  if (lower.includes('food') || lower.includes('coffee')) {
    return <Coffee size={15} color={color} />;
  }
  if (lower.includes('transport') || lower.includes('travel')) {
    return <Truck size={15} color={color} />;
  }
  if (lower.includes('shop')) {
    return <ShoppingBag size={15} color={color} />;
  }
  if (lower.includes('util') || lower.includes('bill')) {
    return <Zap size={15} color={color} />;
  }
  if (lower.includes('home') || lower.includes('well')) {
    return <Home size={15} color={color} />;
  }
  return <Tag size={15} color={color} />;
}

export function InsightsScreen() {
  const router = useRouter();
  const { colors, radii, spacing } = useTheme();
  const [period, setPeriod] = useState<FinancialPeriod>('monthly');
  const [selectedCatName, setSelectedCatName] = useState<string | null>(null);
  const [selectedHeatIdx, setSelectedHeatIdx] = useState<number | null>(null);
  const [reconciled, setReconciled] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const transactions = useFinanceStore((s) => s.transactions);
  const plans = useFinanceStore((s) => s.plans);

  const overview = useMemo(
    () => getPeriodOverview(transactions, period),
    [transactions, period]
  );

  const linePoints = useMemo(
    () => getSpendingSeries(transactions, period),
    [transactions, period]
  );

  const topCategories = useMemo(
    () => getTopExpenseCategories(transactions, period),
    [transactions, period]
  );

  const activeCategory =
    topCategories.find((c) => c.categoryName === selectedCatName) ?? topCategories[0];

  // 14-day Spending Heatmap from real transactions
  const heatmapDays = useMemo(() => {
    const today = new Date();
    const list: { date: string; label: string; total: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = subDays(today, i);
      const iso = format(d, 'yyyy-MM-dd');
      const total = transactions
        .filter((t) => t.type === 'expense' && t.date === iso)
        .reduce((s, t) => s + t.amount, 0);
      list.push({ date: iso, label: format(d, 'MMM d'), total });
    }
    return list;
  }, [transactions]);

  const maxHeat = Math.max(...heatmapDays.map((d) => d.total), 1);

  const goalAnalytics = useMemo(() => {
    const saved = plans.reduce((s, p) => s + p.savedAmount, 0);
    const target = plans.reduce((s, p) => {
      const alt = p.alternatives.find((a) => a.id === p.selectedAlternative);
      return s + (alt?.estimatedCost ?? p.targetAmount);
    }, 0);
    const remaining = Math.max(0, target - saved);
    const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    return { saved, target, remaining, pct };
  }, [plans]);

  const delta = overview.expenseChangePct;
  const deltaPositive = delta !== null && delta >= 0;
  const deltaColor = deltaPositive ? colors.expense : colors.income;
  const deltaBg = deltaPositive ? colors.expenseSoft : colors.incomeSoft;
  const DeltaIcon = deltaPositive ? ArrowUpRight : ArrowDownRight;

  return (
    <AppScreen scrollable>
      <ScreenHeader
        title="Spending Analytics"
        subtitle="Real-time journal insights"
      />

      <View style={{ gap: spacing.lg }}>
        <PeriodSelector
          value={period}
          onChange={(p) => {
            setPeriod(p);
            setSelectedCatName(null);
          }}
        />

        {/* Top Total Expense & Period Comparison */}
        <AppCard variant="outlined" padding="md">
          <View style={styles.topStatsRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <AppText variant="caption" tone="muted">
                Total Expenses ({period})
              </AppText>
              <CurrencyText
                amount={overview.expenses}
                variant="display"
                style={{ marginTop: 2 }}
              />
            </View>

            {delta !== null ? (
              <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
                <View
                  style={[
                    styles.deltaBadge,
                    { backgroundColor: deltaBg, borderRadius: radii.pill },
                  ]}
                >
                  <DeltaIcon size={12} color={deltaColor} />
                  <AppText
                    variant="captionMedium"
                    style={{ color: deltaColor, marginLeft: 3 }}
                  >
                    {Math.abs(delta)}%
                  </AppText>
                </View>
                <AppText variant="caption" tone="subtle" style={{ marginTop: 4 }}>
                  vs previous
                </AppText>
              </View>
            ) : null}
          </View>

          {/* Interactive Smooth Lavender Line Chart */}
          <View style={{ marginTop: spacing.md }}>
            <SpendingLineChart points={linePoints} />
          </View>
        </AppCard>

        {/* Ranked Top Categories */}
        <View>
          <SectionHeader
            title="Top Categories"
            actionLabel="See All"
            onActionPress={() => router.push('/(tabs)/journal')}
          />

          {topCategories.length === 0 ? (
            <AppCard variant="outlined" padding="md">
              <AppText variant="caption" tone="muted">
                No expenses recorded for this period yet.
              </AppText>
            </AppCard>
          ) : (
            <AppCard variant="outlined" padding="none" style={{ overflow: 'hidden' }}>
              {topCategories.map((cat, idx) => {
                const isSelected = activeCategory?.categoryName === cat.categoryName;
                return (
                  <Pressable
                    key={cat.categoryName}
                    onPress={() => setSelectedCatName(cat.categoryName)}
                    style={({ pressed }) => [
                      styles.catRow,
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.md,
                        backgroundColor: isSelected
                          ? colors.primarySoft
                          : pressed
                          ? colors.surfaceSubtle
                          : colors.surface,
                        borderBottomWidth:
                          idx < topCategories.length - 1 ? StyleSheet.hairlineWidth : 0,
                        borderBottomColor: colors.divider,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.catIconBox,
                        {
                          backgroundColor: colors.surfaceSubtle,
                          borderRadius: radii.pill,
                        },
                      ]}
                    >
                      <CategoryIcon name={cat.categoryName} color={colors.primary} />
                    </View>

                    <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.md }}>
                      <View style={styles.catTopLine}>
                        <AppText
                          variant="bodySemiBold"
                          numberOfLines={1}
                          ellipsizeMode="tail"
                          style={{ flex: 1, minWidth: 0, marginRight: 8 }}
                        >
                          {cat.categoryName}
                        </AppText>
                        <CurrencyText
                          amount={cat.amount}
                          variant="bodySemiBold"
                          style={{ flexShrink: 0 }}
                        />
                      </View>

                      <View style={[styles.catBarRow, { marginTop: 6 }]}>
                        <View
                          style={[
                            styles.track,
                            {
                              flex: 1,
                              backgroundColor: colors.surfaceSubtle,
                              borderRadius: radii.pill,
                            },
                          ]}
                        >
                          <View
                            style={{
                              width: `${Math.max(4, cat.percentage)}%`,
                              height: '100%',
                              backgroundColor: colors.primary,
                              borderRadius: radii.pill,
                            }}
                          />
                        </View>
                        <AppText
                          variant="caption"
                          tone="muted"
                          style={{ marginLeft: 10, flexShrink: 0, minWidth: 32, textAlign: 'right' }}
                        >
                          {cat.percentage}%
                        </AppText>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </AppCard>
          )}

          {/* Subcategory Breakdown for Selected Category */}
          {activeCategory && activeCategory.subcategories.length > 0 ? (
            <View
              style={[
                styles.subDrilldown,
                {
                  backgroundColor: colors.surfaceSubtle,
                  borderRadius: radii.md,
                  padding: spacing.md,
                  marginTop: spacing.sm,
                  gap: spacing.xs,
                },
              ]}
            >
              <AppText variant="label" tone="brand">
                {activeCategory.categoryName.toUpperCase()} BREAKDOWN
              </AppText>
              {activeCategory.subcategories.map((sub) => (
                <View key={sub.name} style={styles.subRow}>
                  <AppText variant="caption" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
                    {sub.name}
                  </AppText>
                  <CurrencyText amount={sub.amount} variant="captionMedium" />
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <FinancialSummaryCard
          income={overview.income}
          expenses={overview.expenses}
          periodLabel={period.charAt(0).toUpperCase() + period.slice(1)}
        />

        {/* 14-Day Activity Heatmap */}
        <FinancialChartCard
          title="14-Day Spending Heatmap"
          subtitle="Tap any day to inspect daily spend"
        >
          <View style={styles.heatmapGrid}>
            {heatmapDays.map((d, idx) => {
              const intensity = d.total > 0 ? Math.max(0.2, d.total / maxHeat) : 0.06;
              const active = selectedHeatIdx === idx;
              return (
                <Pressable
                  key={d.date}
                  onPress={() => setSelectedHeatIdx(active ? null : idx)}
                  style={[
                    styles.heatCell,
                    {
                      borderRadius: radii.sm,
                      backgroundColor:
                        d.total > 0
                          ? `rgba(159, 161, 255, ${intensity.toFixed(2)})`
                          : colors.surfaceSubtle,
                      borderWidth: active ? 2 : 1,
                      borderColor: active ? colors.primary : colors.borderSubtle,
                    },
                  ]}
                >
                  <AppText variant="label" style={{ fontSize: 9 }}>
                    {d.date.slice(8)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          {selectedHeatIdx !== null && heatmapDays[selectedHeatIdx] ? (
            <AppText variant="captionMedium" tone="brand" style={{ marginTop: spacing.sm }}>
              {heatmapDays[selectedHeatIdx].label}:{' '}
              <CurrencyText
                amount={heatmapDays[selectedHeatIdx].total}
                variant="captionMedium"
                tone="brand"
              />
            </AppText>
          ) : null}
        </FinancialChartCard>

        {/* Goal Analytics */}
        <FinancialChartCard
          title="Savings & Goal Funding"
          subtitle={`${goalAnalytics.pct}% of active plan targets funded`}
        >
          <View style={[styles.track, { backgroundColor: colors.surfaceSubtle, borderRadius: radii.pill }]}>
            <View
              style={{
                width: `${goalAnalytics.pct}%`,
                height: '100%',
                backgroundColor: colors.income,
                borderRadius: radii.pill,
              }}
            />
          </View>
          <View style={[styles.rowBetween, { marginTop: spacing.sm }]}>
            <View>
              <AppText variant="caption" tone="muted">
                Saved
              </AppText>
              <CurrencyText amount={goalAnalytics.saved} tone="income" variant="bodySemiBold" />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <AppText variant="caption" tone="muted">
                Remaining
              </AppText>
              <CurrencyText amount={goalAnalytics.remaining} variant="bodySemiBold" />
            </View>
          </View>
        </FinancialChartCard>

        {/* Reconciliation */}
        <AppCard variant="outlined" padding="md">
          <View style={styles.rowBetween}>
            <View style={[styles.rowCenter, { flex: 1, minWidth: 0, marginRight: spacing.sm }]}>
              <Scale size={18} color={colors.primary} style={{ flexShrink: 0 }} />
              <View style={{ marginLeft: spacing.sm, flex: 1, minWidth: 0 }}>
                <AppText variant="bodySemiBold" numberOfLines={1}>
                  Period Reconciliation
                </AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {reconciled
                    ? 'Marked as reconciled for this period'
                    : 'Verify wallet balances match journal'}
                </AppText>
              </View>
            </View>
            <StatusBadge
              label={reconciled ? 'Reconciled' : 'Pending'}
              tone={reconciled ? 'income' : 'warning'}
            />
          </View>
          <AppButton
            title={reconciled ? 'Period Reconciled' : 'Mark Period Reconciled'}
            variant={reconciled ? 'secondary' : 'primary'}
            size="sm"
            disabled={reconciled}
            leftIcon={<CheckCircle2 size={15} color={colors.primaryTextOnBrand} />}
            onPress={() => setConfirmOpen(true)}
            style={{ marginTop: spacing.md }}
            fullWidth
          />
        </AppCard>
      </View>

      <ConfirmDialog
        visible={confirmOpen}
        title="Mark Period Reconciled?"
        message="This confirms you have reviewed your wallet balances and journal entries for this period."
        confirmLabel="Mark Reconciled"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setReconciled(true);
          setConfirmOpen(false);
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topStatsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  deltaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catIconBox: {
    width: 34,
    height: 34,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    height: 6,
    overflow: 'hidden',
  },
  subDrilldown: {},
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heatCell: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
