import { Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CurrencyText } from '../../components/finance';
import { SectionHeader } from '../../components/layout';
import {
  AppButton,
  AppCard,
  AppText,
  EmptyState,
  FilterChip,
  SegmentedControl,
  StatusBadge,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { ReserveAllocation } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { subMoney, sumMoney } from '../../utils/money';
import { getWalletColor, getWalletSoftBg } from '../../utils/walletAppearance';
import {
  CreateReserveSheet,
  getPurposeMeta,
  ReserveDetailsSheet,
} from './ReserveSheets';

type ReserveGroupMode = 'purpose' | 'wallet';

export function ReservesView() {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const allWallets = useFinanceStore((s) => s.wallets);
  const activeWallets = useMemo(() => allWallets.filter((w) => !w.archived), [allWallets]);
  const reserves = useFinanceStore((s) => s.reserves);
  const bills = useFinanceStore((s) => s.bills);
  const plans = useFinanceStore((s) => s.plans);

  const [walletFilter, setWalletFilter] = useState<string>('all');
  const [groupMode, setGroupMode] = useState<ReserveGroupMode>('purpose');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedReserveId, setSelectedReserveId] = useState<string | null>(null);

  const activeReserves = useMemo(
    () => reserves.filter((r) => r.status === 'active'),
    [reserves]
  );

  const filteredReserves = useMemo(
    () =>
      activeReserves.filter((r) =>
        walletFilter === 'all' ? true : r.walletId === walletFilter
      ),
    [activeReserves, walletFilter]
  );

  const summary = useMemo(() => {
    const totalBalance = sumMoney(activeWallets.map((w) => w.balance));
    const totalReserved = sumMoney(activeWallets.map((w) => w.reservedBalance));
    const totalAvailable = Math.max(0, subMoney(totalBalance, totalReserved));
    return {
      totalReserved,
      totalAvailable,
      activeCount: activeReserves.length,
    };
  }, [activeWallets, activeReserves.length]);

  const groupedSections = useMemo(() => {
    const map = new Map<string, { title: string; items: ReserveAllocation[] }>();
    filteredReserves.forEach((r) => {
      const wallet = allWallets.find((w) => w.id === r.walletId);
      const key = groupMode === 'wallet' ? r.walletId : r.purposeType;
      const title =
        groupMode === 'wallet'
          ? wallet?.name ?? 'Wallet'
          : getPurposeMeta(r.purposeType).label;
      const existing = map.get(key) ?? { title, items: [] };
      existing.items.push(r);
      map.set(key, existing);
    });
    return Array.from(map.entries()).map(([key, val]) => ({
      key,
      ...val,
      subtotal: sumMoney(val.items.map((i) => i.amount)),
    }));
  }, [filteredReserves, groupMode, allWallets]);

  return (
    <View style={{ gap: spacing.md }}>
      {/* Summary Strip */}
      <AppCard variant="outlined" padding="md">
        <View style={styles.summaryRow}>
          <View style={styles.summaryCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Total Reserved
            </AppText>
            <CurrencyText
              amount={summary.totalReserved}
              compact
              tone="transfer"
              variant="h3"
              style={{ marginTop: 2 }}
            />
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.summaryCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Available
            </AppText>
            <CurrencyText
              amount={summary.totalAvailable}
              compact
              tone="income"
              variant="h3"
              style={{ marginTop: 2 }}
            />
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.summaryCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Allocations
            </AppText>
            <AppText variant="h3" style={{ marginTop: 2 }}>
              {summary.activeCount}
            </AppText>
          </View>
        </View>
      </AppCard>

      {/* Header + Add Reserve */}
      <SectionHeader
        title="Reserve Allocations"
        subtitle="Earmarked funds inside your wallets"
        rightSlot={
          <AppButton
            title="Add Reserve"
            size="sm"
            variant="primary"
            leftIcon={<Plus size={14} color={colors.primaryTextOnBrand} />}
            onPress={() => setCreateOpen(true)}
          />
        }
      />

      {/* Wallet Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <FilterChip
          label="All Wallets"
          selected={walletFilter === 'all'}
          onPress={() => setWalletFilter('all')}
        />
        {activeWallets.map((w) => (
          <FilterChip
            key={w.id}
            label={w.name}
            selected={walletFilter === w.id}
            onPress={() => setWalletFilter(w.id)}
          />
        ))}
      </ScrollView>

      {/* Group By */}
      <SegmentedControl<ReserveGroupMode>
        size="sm"
        value={groupMode}
        onChange={setGroupMode}
        options={[
          { label: 'By Purpose', value: 'purpose' },
          { label: 'By Wallet', value: 'wallet' },
        ]}
      />

      {/* Allocations List */}
      {groupedSections.length === 0 ? (
        <EmptyState
          title="No active reserves"
          description="Reserve money for upcoming bills, emergencies, or goals without moving funds."
          actionLabel="Add Reserve"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {groupedSections.map((sec) => (
            <View key={sec.key} style={{ gap: spacing.xs }}>
              <View style={styles.groupHeader}>
                <AppText variant="captionMedium" tone="muted">
                  {sec.title}
                </AppText>
                <CurrencyText amount={sec.subtotal} compact tone="muted" variant="captionMedium" />
              </View>

              <AppCard variant="outlined" padding="none" style={{ overflow: 'hidden' }}>
                {sec.items.map((item, idx) => {
                  const wallet = allWallets.find((w) => w.id === item.walletId);
                  const meta = getPurposeMeta(item.purposeType);
                  const Icon = meta.Icon;
                  const accent = getWalletColor(wallet?.accentColor ?? item.accentColor);
                  const softBg = getWalletSoftBg(accent);
                  const linkedBill = item.linkedBillId
                    ? bills.find((b) => b.id === item.linkedBillId)
                    : undefined;
                  const linkedGoal = item.linkedGoalId
                    ? plans.find((p) => p.id === item.linkedGoalId)
                    : undefined;
                  const walletPct =
                    wallet && wallet.balance > 0
                      ? Math.min(100, Math.round((item.amount / wallet.balance) * 100))
                      : 0;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setSelectedReserveId(item.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.name} reserve`}
                      style={({ pressed }) => [
                        styles.row,
                        {
                          paddingHorizontal: spacing.md,
                          paddingVertical: spacing.sm + 3,
                          backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                          borderBottomWidth:
                            idx < sec.items.length - 1 ? StyleSheet.hairlineWidth : 0,
                          borderBottomColor: colors.divider,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconBox,
                          { backgroundColor: softBg, borderRadius: radii.pill },
                        ]}
                      >
                        <Icon size={16} color={accent} />
                      </View>

                      <View style={{ flex: 1, minWidth: 0, marginHorizontal: spacing.md }}>
                        <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                          {item.name}
                        </AppText>
                        <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                          {wallet?.name ?? 'Wallet'}
                          {item.targetDate
                            ? ` · ${formatDisplayDate(item.targetDate, dateFormat)}`
                            : ''}
                        </AppText>

                        {(linkedBill || linkedGoal || item.isLegacy) && (
                          <View style={styles.badgeRow}>
                            {item.isLegacy ? (
                              <StatusBadge label="Legacy" tone="neutral" />
                            ) : null}
                            {linkedBill ? (
                              <StatusBadge label={`Bill: ${linkedBill.title}`} tone="warning" />
                            ) : null}
                            {linkedGoal ? (
                              <StatusBadge label={`Goal: ${linkedGoal.title}`} tone="brand" />
                            ) : null}
                          </View>
                        )}

                        <View
                          style={[
                            styles.progressTrack,
                            {
                              backgroundColor: colors.surfaceSubtle,
                              borderRadius: radii.pill,
                              marginTop: 6,
                            },
                          ]}
                        >
                          <View
                            style={{
                              width: `${Math.max(4, walletPct)}%`,
                              height: '100%',
                              backgroundColor: accent,
                              borderRadius: radii.pill,
                            }}
                          />
                        </View>
                      </View>

                      <View style={styles.amountCol}>
                        <CurrencyText amount={item.amount} variant="bodySemiBold" tone="transfer" />
                        <AppText variant="caption" tone="subtle">
                          {walletPct}%
                        </AppText>
                      </View>
                    </Pressable>
                  );
                })}
              </AppCard>
            </View>
          ))}
        </View>
      )}

      <CreateReserveSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        initialWalletId={walletFilter !== 'all' ? walletFilter : undefined}
      />

      <ReserveDetailsSheet
        allocationId={selectedReserveId}
        onClose={() => setSelectedReserveId(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  vDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    marginHorizontal: 6,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  progressTrack: {
    height: 4,
    overflow: 'hidden',
  },
  amountCol: {
    flexShrink: 0,
    alignItems: 'flex-end',
  },
});
