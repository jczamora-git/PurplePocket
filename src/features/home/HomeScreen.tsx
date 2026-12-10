import { useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  Eye,
  EyeOff,
  MoreHorizontal,
  Repeat,
  Settings,
  TrendingUp,
  Wallet as WalletIcon,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  BalanceHero,
  CurrencyText,
  GoalProgressCard,
  PeriodSelector,
  QuickActionTile,
  QuickOverviewGrid,
  SpendingBarChartCard,
  TransactionRow,
  WalletCard,
} from '../../components/finance';
import { AppScreen, SectionHeader } from '../../components/layout';
import {
  AppCard,
  AppText,
  IconButton,
  StatusBadge,
  getToneForMoneyStatus,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useUIStore } from '../../stores/useUIStore';
import { useTheme } from '../../theme';
import { FinancialPeriod } from '../../types/finance';
import { getPeriodOverview, getSpendingSeries } from '../../utils/analytics';
import { formatDisplayDate } from '../../utils/format';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

export function HomeScreen() {
  const router = useRouter();
  const { colors, radii, sizes, spacing } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const [overviewPeriod, setOverviewPeriod] = useState<FinancialPeriod>('monthly');
  const [chartPeriod, setChartPeriod] = useState<FinancialPeriod>('daily');

  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const toggleHideBalances = usePreferencesStore((s) => s.toggleHideBalances);
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const openQuickAddForm = useUIStore((s) => s.openQuickAddForm);
  const openQuickAddMenu = useUIStore((s) => s.openQuickAddMenu);

  const allWallets = useFinanceStore((s) => s.wallets);
  const wallets = useMemo(() => allWallets.filter((w) => !w.archived), [allWallets]);
  const transactions = useFinanceStore((s) => s.transactions);
  const bills = useFinanceStore((s) => s.bills);
  const expectedIncome = useFinanceStore((s) => s.expectedIncome);
  const plans = useFinanceStore((s) => s.plans);

  const carouselCardWidth = Math.min(184, Math.max(154, Math.round((windowWidth - 48) * 0.46)));

  const totals = useMemo(() => {
    const total = wallets.reduce((acc, w) => acc + w.balance, 0);
    const reserved = wallets.reduce((acc, w) => acc + w.reservedBalance, 0);
    return {
      total,
      reserved,
      available: Math.max(0, total - reserved),
    };
  }, [wallets]);

  const overviewMetrics = useMemo(
    () => getPeriodOverview(transactions, overviewPeriod),
    [transactions, overviewPeriod]
  );

  const chartPoints = useMemo(
    () => getSpendingSeries(transactions, chartPeriod),
    [transactions, chartPeriod]
  );

  const recentTransactions = transactions.slice(0, 4);
  const upcomingBills = bills.filter((b) => b.status !== 'paid').slice(0, 2);
  const activeIncoming = expectedIncome.filter((i) => i.status !== 'received').slice(0, 2);
  const activePlans = plans.filter((p) => p.status === 'active').slice(0, 2);

  return (
    <AppScreen scrollable>
      {/* Compact Brand Header */}
      <View style={[styles.header, { paddingTop: spacing.xs, paddingBottom: spacing.sm }]}>
        <View style={styles.brandRow}>
          <View
            style={[
              styles.brandBadge,
              { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
            ]}
          >
            <WalletIcon size={16} color={colors.primary} />
          </View>
          <View style={{ minWidth: 0 }}>
            <AppText variant="bodySemiBold" numberOfLines={1}>
              PurplePocket
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Lavender Cloud
            </AppText>
          </View>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            accessibilityLabel={hideBalances ? 'Show balances' : 'Hide balances'}
            variant="surface"
            onPress={toggleHideBalances}
            icon={
              hideBalances ? (
                <EyeOff size={sizes.iconMd} color={colors.textPrimary} />
              ) : (
                <Eye size={sizes.iconMd} color={colors.textPrimary} />
              )
            }
          />
          <IconButton
            accessibilityLabel="Open Settings"
            variant="surface"
            onPress={() => router.push('/settings')}
            icon={<Settings size={sizes.iconMd} color={colors.textPrimary} />}
          />
        </View>
      </View>

      <View style={{ gap: spacing.lg }}>
        {/* Greeting + Featured Balance Card */}
        <View style={{ gap: spacing.sm }}>
          <View>
            <AppText variant="caption" tone="muted">
              {getGreeting()},
            </AppText>
            <AppText variant="h2" numberOfLines={1}>
              Your Pocket Overview
            </AppText>
          </View>

          <BalanceHero
            totalBalance={totals.total}
            availableBalance={totals.available}
            reservedBalance={totals.reserved}
          />
        </View>

        {/* Compact Quick Actions */}
        <View style={styles.quickActionsRow}>
          <QuickActionTile
            label="Income"
            tintBg={colors.surface}
            icon={<ArrowDownLeft size={20} color={colors.income} />}
            onPress={() => openQuickAddForm('income')}
          />
          <QuickActionTile
            label="Expense"
            tintBg={colors.surface}
            icon={<ArrowUpRight size={20} color={colors.expense} />}
            onPress={() => openQuickAddForm('expense')}
          />
          <QuickActionTile
            label="Transfer"
            tintBg={colors.primarySoft}
            icon={<Repeat size={20} color={colors.primary} />}
            onPress={() => openQuickAddForm('transfer')}
          />
          <QuickActionTile
            label="More"
            tintBg={colors.surface}
            icon={<MoreHorizontal size={20} color={colors.textPrimary} />}
            onPress={openQuickAddMenu}
          />
        </View>

        {/* Quick Overview 2x2 Grid */}
        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Quick Overview"
            actionLabel="Insights"
            onActionPress={() => router.push('/(tabs)/insights')}
          />
          <PeriodSelector value={overviewPeriod} onChange={setOverviewPeriod} />
          <QuickOverviewGrid metrics={overviewMetrics} />
        </View>

        {/* Dark-Purple Spending Analysis Bar Chart */}
        <SpendingBarChartCard
          points={chartPoints}
          period={chartPeriod}
          onPeriodChange={setChartPeriod}
        />

        {/* Wallets Carousel */}
        <View>
          <SectionHeader
            title="Wallets"
            actionLabel="Manage"
            onActionPress={() => router.push('/(tabs)/money')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.carouselScroll}
            contentContainerStyle={styles.walletCarousel}
          >
            {wallets.map((w) => (
              <WalletCard
                key={w.id}
                wallet={w}
                compact
                style={{ width: carouselCardWidth }}
                onPress={() => router.push('/(tabs)/money')}
              />
            ))}
          </ScrollView>
        </View>

        {/* Recent Transactions */}
        <View>
          <SectionHeader
            title="Recent Activity"
            actionLabel="See All"
            onActionPress={() => router.push('/(tabs)/journal')}
          />
          <AppCard variant="outlined" padding="none" style={styles.listCard}>
            {recentTransactions.map((tx, idx) => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                showDivider={idx < recentTransactions.length - 1}
                onPress={() => router.push('/(tabs)/journal')}
              />
            ))}
          </AppCard>
        </View>

        {/* Upcoming Bills & Expected Income */}
        {(upcomingBills.length > 0 || activeIncoming.length > 0) && (
          <View>
            <SectionHeader
              title="Upcoming"
              actionLabel="Money"
              onActionPress={() => router.push('/(tabs)/money')}
            />
            <AppCard variant="outlined" padding="none" style={styles.listCard}>
              {upcomingBills.map((bill, idx) => {
                const badge = getToneForMoneyStatus(bill.status);
                const showDiv = idx < upcomingBills.length - 1 || activeIncoming.length > 0;
                return (
                  <Pressable
                    key={bill.id}
                    onPress={() => router.push('/(tabs)/money')}
                    style={({ pressed }) => [
                      styles.upcomingRow,
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm + 2,
                        backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                        borderBottomWidth: showDiv ? StyleSheet.hairlineWidth : 0,
                        borderBottomColor: colors.divider,
                      },
                    ]}
                  >
                    <CalendarClock size={18} color={colors.warning} style={{ flexShrink: 0 }} />
                    <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
                      <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                        {bill.title}
                      </AppText>
                      <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                        {bill.payee} · Due {formatDisplayDate(bill.dueDate, dateFormat)}
                      </AppText>
                    </View>
                    <View style={styles.upcomingRight}>
                      <CurrencyText amount={bill.amount} variant="bodySemiBold" />
                      <StatusBadge label={badge.label} tone={badge.tone} />
                    </View>
                  </Pressable>
                );
              })}
              {activeIncoming.map((inc, idx) => {
                const badge = getToneForMoneyStatus(inc.status);
                const showDiv = idx < activeIncoming.length - 1;
                return (
                  <Pressable
                    key={inc.id}
                    onPress={() => router.push('/(tabs)/money')}
                    style={({ pressed }) => [
                      styles.upcomingRow,
                      {
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm + 2,
                        backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                        borderBottomWidth: showDiv ? StyleSheet.hairlineWidth : 0,
                        borderBottomColor: colors.divider,
                      },
                    ]}
                  >
                    <TrendingUp size={18} color={colors.income} style={{ flexShrink: 0 }} />
                    <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
                      <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                        {inc.title}
                      </AppText>
                      <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                        {inc.source} · {formatDisplayDate(inc.expectedDate, dateFormat)}
                      </AppText>
                    </View>
                    <View style={styles.upcomingRight}>
                      <CurrencyText amount={inc.amount} tone="income" variant="bodySemiBold" />
                      <StatusBadge label={badge.label} tone={badge.tone} />
                    </View>
                  </Pressable>
                );
              })}
            </AppCard>
          </View>
        )}

        {/* Active Goals */}
        {activePlans.length > 0 && (
          <View>
            <SectionHeader
              title="Active Goals"
              actionLabel="Plans"
              onActionPress={() => router.push('/(tabs)/plans')}
            />
            <View style={{ gap: spacing.xs + 2 }}>
              {activePlans.map((plan) => (
                <GoalProgressCard
                  key={plan.id}
                  plan={plan}
                  compact
                  onPress={() => router.push('/(tabs)/plans')}
                />
              ))}
            </View>
          </View>
        )}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandBadge: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  carouselScroll: {
    flexGrow: 0,
    marginHorizontal: -16,
  },
  walletCarousel: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  listCard: {
    overflow: 'hidden',
  },
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upcomingRight: {
    alignItems: 'flex-end',
    gap: 4,
    marginLeft: 8,
    flexShrink: 0,
  },
});
