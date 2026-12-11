import { format } from 'date-fns';
import { CalendarClock, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { BillPayable, ExpectedIncome } from '../../types/finance';
import { buildMonthGrid, getTodayIso, WEEKDAY_LABELS } from '../../utils/calendar';
import { formatDisplayDate } from '../../utils/format';
import { AppButton } from '../ui/AppButton';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';
import { StatusBadge, getToneForMoneyStatus } from '../ui/StatusBadge';
import { CurrencyText } from './CurrencyText';

export interface MoneyCalendarViewProps {
  bills: BillPayable[];
  expectedIncome: ExpectedIncome[];
  onSelectBill: (bill: BillPayable) => void;
  onSelectIncome: (inc: ExpectedIncome) => void;
}

export function MoneyCalendarView({
  bills,
  expectedIncome,
  onSelectBill,
  onSelectIncome,
}: MoneyCalendarViewProps) {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIso, setSelectedIso] = useState(getTodayIso());

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  // Group dated items by YYYY-MM-DD
  const itemsByDate = useMemo(() => {
    const map = new Map<string, { bills: BillPayable[]; incomes: ExpectedIncome[] }>();
    bills.forEach((b) => {
      if (!b.dueDate) return;
      const entry = map.get(b.dueDate) ?? { bills: [], incomes: [] };
      entry.bills.push(b);
      map.set(b.dueDate, entry);
    });
    expectedIncome.forEach((i) => {
      if (!i.expectedDate) return;
      const entry = map.get(i.expectedDate) ?? { bills: [], incomes: [] };
      entry.incomes.push(i);
      map.set(i.expectedDate, entry);
    });
    return map;
  }, [bills, expectedIncome]);

  // Monthly overview totals (scheduled in current month)
  const monthlyTotals = useMemo(() => {
    let incoming = 0;
    let outgoing = 0;
    expectedIncome.forEach((i) => {
      if (i.expectedDate?.startsWith(monthPrefix)) {
        incoming += i.amount;
      }
    });
    bills.forEach((b) => {
      if (b.dueDate.startsWith(monthPrefix)) {
        outgoing += b.amount;
      }
    });
    return {
      incoming,
      outgoing,
      net: incoming - outgoing,
    };
  }, [bills, expectedIncome, monthPrefix]);

  const selectedDayItems = itemsByDate.get(selectedIso) ?? { bills: [], incomes: [] };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const jumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedIso(getTodayIso());
  };

  const monthLabel = format(new Date(viewYear, viewMonth, 1), 'MMMM yyyy');

  return (
    <View style={{ gap: spacing.md }}>
      {/* Monthly Overview */}
      <AppCard variant="outlined" padding="md">
        <View style={styles.overviewRow}>
          <View style={styles.overviewCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Scheduled In
            </AppText>
            <CurrencyText
              amount={monthlyTotals.incoming}
              compact
              tone="income"
              variant="bodySemiBold"
              style={{ marginTop: 2 }}
            />
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.overviewCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Scheduled Out
            </AppText>
            <CurrencyText
              amount={monthlyTotals.outgoing}
              compact
              tone="expense"
              variant="bodySemiBold"
              style={{ marginTop: 2 }}
            />
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.overviewCol}>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              Net Projected
            </AppText>
            <CurrencyText
              amount={monthlyTotals.net}
              showSign
              compact
              toneBySign
              variant="bodySemiBold"
              style={{ marginTop: 2 }}
            />
          </View>
        </View>
      </AppCard>

      {/* Calendar Card */}
      <AppCard variant="outlined" padding="md">
        {/* Month Header */}
        <View style={styles.monthHeader}>
          <IconButton
            accessibilityLabel="Previous month"
            size="sm"
            variant="subtle"
            onPress={() => shiftMonth(-1)}
            icon={<ChevronLeft size={16} color={colors.textPrimary} />}
          />
          <View style={styles.monthTitleWrap}>
            <AppText variant="h3" numberOfLines={1}>
              {monthLabel}
            </AppText>
            <AppButton title="Today" size="sm" variant="ghost" onPress={jumpToday} />
          </View>
          <IconButton
            accessibilityLabel="Next month"
            size="sm"
            variant="subtle"
            onPress={() => shiftMonth(1)}
            icon={<ChevronRight size={16} color={colors.textPrimary} />}
          />
        </View>

        {/* Weekday Headings */}
        <View style={[styles.weekRow, { marginTop: spacing.md }]}>
          {WEEKDAY_LABELS.map((day) => (
            <View key={day} style={styles.dayCell}>
              <AppText variant="label" tone="muted" style={{ fontSize: 10 }}>
                {day}
              </AppText>
            </View>
          ))}
        </View>

        {/* 7-Column Date Grid */}
        <View style={styles.gridWrap}>
          {cells.map((cell) => {
            const isSelected = cell.iso === selectedIso;
            const dayData = itemsByDate.get(cell.iso);
            const hasIncome = Boolean(dayData && dayData.incomes.length > 0);
            const hasBill = Boolean(dayData && dayData.bills.length > 0);

            return (
              <Pressable
                key={cell.iso}
                onPress={() => setSelectedIso(cell.iso)}
                accessibilityRole="button"
                accessibilityLabel={cell.iso}
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.dayCell,
                  styles.dateBtn,
                  {
                    borderRadius: radii.md,
                    backgroundColor: isSelected
                      ? colors.primary
                      : cell.isToday
                      ? colors.primarySoft
                      : 'transparent',
                    borderWidth: cell.isToday && !isSelected ? 1 : 0,
                    borderColor: colors.primary,
                    opacity: cell.inCurrentMonth ? 1 : 0.35,
                  },
                ]}
              >
                <AppText
                  variant={isSelected || cell.isToday ? 'bodySemiBold' : 'body'}
                  style={{
                    fontSize: 13,
                    color: isSelected
                      ? colors.primaryTextOnBrand
                      : cell.isToday
                      ? colors.primary
                      : colors.textPrimary,
                  }}
                >
                  {cell.dayNumber}
                </AppText>
                <View style={styles.dotsRow}>
                  {hasIncome ? (
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isSelected
                            ? colors.primaryTextOnBrand
                            : colors.income,
                        },
                      ]}
                    />
                  ) : null}
                  {hasBill ? (
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isSelected
                            ? colors.primaryTextOnBrand
                            : colors.warning,
                        },
                      ]}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </AppCard>

      {/* Selected Date Scheduled Items */}
      <View style={{ gap: spacing.xs }}>
        <AppText variant="captionMedium" tone="muted">
          {formatDisplayDate(selectedIso, dateFormat)}
        </AppText>

        {selectedDayItems.bills.length === 0 && selectedDayItems.incomes.length === 0 ? (
          <AppCard variant="outlined" padding="md">
            <AppText variant="caption" tone="muted">
              No scheduled bills or expected income on this date.
            </AppText>
          </AppCard>
        ) : (
          <AppCard variant="outlined" padding="none" style={{ overflow: 'hidden' }}>
            {selectedDayItems.incomes.map((inc, idx) => {
              const badge = getToneForMoneyStatus(inc.status);
              const showDiv =
                idx < selectedDayItems.incomes.length - 1 ||
                selectedDayItems.bills.length > 0;
              return (
                <Pressable
                  key={inc.id}
                  onPress={() => onSelectIncome(inc)}
                  style={({ pressed }) => [
                    styles.itemRow,
                    {
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.sm + 2,
                      backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                      borderBottomWidth: showDiv ? StyleSheet.hairlineWidth : 0,
                      borderBottomColor: colors.divider,
                    },
                  ]}
                >
                  <TrendingUp size={17} color={colors.income} style={{ flexShrink: 0 }} />
                  <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
                    <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                      {inc.title}
                    </AppText>
                    <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                      {inc.source} · {inc.walletName}
                    </AppText>
                  </View>
                  <View style={styles.itemRight}>
                    <CurrencyText amount={inc.amount} tone="income" variant="bodySemiBold" />
                    <StatusBadge label={badge.label} tone={badge.tone} />
                  </View>
                </Pressable>
              );
            })}

            {selectedDayItems.bills.map((bill, idx) => {
              const badge = getToneForMoneyStatus(bill.status);
              const showDiv = idx < selectedDayItems.bills.length - 1;
              return (
                <Pressable
                  key={bill.id}
                  onPress={() => onSelectBill(bill)}
                  style={({ pressed }) => [
                    styles.itemRow,
                    {
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.sm + 2,
                      backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                      borderBottomWidth: showDiv ? StyleSheet.hairlineWidth : 0,
                      borderBottomColor: colors.divider,
                    },
                  ]}
                >
                  <CalendarClock size={17} color={colors.warning} style={{ flexShrink: 0 }} />
                  <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
                    <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                      {bill.title}
                    </AppText>
                    <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                      {bill.payee} · {bill.walletName}
                    </AppText>
                  </View>
                  <View style={styles.itemRight}>
                    <CurrencyText amount={bill.amount} variant="bodySemiBold" />
                    <StatusBadge label={badge.label} tone={badge.tone} />
                  </View>
                </Pressable>
              );
            })}
          </AppCard>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  vDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    marginHorizontal: 6,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  weekRow: {
    flexDirection: 'row',
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  dayCell: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBtn: {
    height: 42,
    paddingVertical: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    height: 5,
    marginTop: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 4,
    marginLeft: 8,
    flexShrink: 0,
  },
});
