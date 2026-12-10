import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  BalanceCard,
  CurrencyText,
  DateGroupHeader,
  FinancialSummaryCard,
  PeriodSelector,
} from '../../components/finance';
import { AppScreen, ScreenHeader, SectionHeader } from '../../components/layout';
import {
  AppButton,
  AppCard,
  AppInput,
  AppSelect,
  AppSheet,
  AppText,
  Checkbox,
  ConfirmDialog,
  DatePicker,
  EmptyState,
  ErrorState,
  FilterChip,
  LoadingState,
  MoneyInput,
  SearchInput,
  SegmentedControl,
  StatusBadge,
  Switch,
  TagChip,
} from '../../components/ui';
import { useTheme } from '../../theme';
import { FinancialPeriod } from '../../types/finance';

export function ComponentShowcaseScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();

  const [inputVal, setInputVal] = useState('');
  const [moneyVal, setMoneyVal] = useState('1250.00');
  const [searchVal, setSearchVal] = useState('');
  const [selectVal, setSelectVal] = useState('cloud');
  const [dateVal, setDateVal] = useState<string | undefined>('2026-12-11');
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(true);
  const [seg, setSeg] = useState('a');
  const [period, setPeriod] = useState<FinancialPeriod>('monthly');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <AppScreen scrollable>
      <ScreenHeader
        title="Component Showcase"
        subtitle="Dev-only Lavender Cloud UI preview"
        onBack={() => router.back()}
      />

      <View style={{ gap: spacing.sectionGap }}>
        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Typography & Badges" />
          <AppCard variant="elevated" padding="md" style={{ gap: spacing.xs }}>
            <AppText variant="display">Display ₱48,250</AppText>
            <AppText variant="h1">Heading 1</AppText>
            <AppText variant="h2">Heading 2</AppText>
            <AppText variant="body">Body regular text with muted secondary copy.</AppText>
            <AppText variant="caption" tone="muted">Caption muted metadata</AppText>
            <View style={styles.wrapRow}>
              <StatusBadge label="Income" tone="income" />
              <StatusBadge label="Expense" tone="expense" />
              <StatusBadge label="Transfer" tone="transfer" />
              <StatusBadge label="Warning" tone="warning" />
              <StatusBadge label="Brand" tone="brand" />
            </View>
          </AppCard>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Buttons" />
          <AppCard variant="elevated" padding="md" style={{ gap: spacing.sm }}>
            <View style={styles.wrapRow}>
              <AppButton title="Primary" variant="primary" onPress={() => {}} />
              <AppButton title="Secondary" variant="secondary" onPress={() => {}} />
              <AppButton title="Outline" variant="outline" onPress={() => {}} />
              <AppButton title="Ghost" variant="ghost" onPress={() => {}} />
              <AppButton title="Danger" variant="danger" onPress={() => {}} />
              <AppButton title="Loading" loading onPress={() => {}} />
              <AppButton title="Disabled" disabled onPress={() => {}} />
            </View>
          </AppCard>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Inputs & Controls" />
          <AppCard variant="elevated" padding="md" style={{ gap: spacing.md }}>
            <AppInput
              label="Text Input"
              placeholder="Enter note..."
              value={inputVal}
              onChangeText={setInputVal}
            />
            <MoneyInput
              label="Money Input"
              value={moneyVal}
              onChangeText={setMoneyVal}
            />
            <SearchInput value={searchVal} onChangeText={setSearchVal} />
            <AppSelect
              label="Select"
              value={selectVal}
              onChange={setSelectVal}
              options={[
                { label: 'Cloud Bank', value: 'cloud' },
                { label: 'GCash Pocket', value: 'gcash' },
              ]}
            />
            <DatePicker
              label="Date Picker"
              value={dateVal}
              allowClear
              onChange={setDateVal}
            />
            <SegmentedControl
              value={seg}
              onChange={setSeg}
              options={[
                { label: 'Option A', value: 'a' },
                { label: 'Option B', value: 'b' },
                { label: 'Option C', value: 'c' },
              ]}
            />
            <View style={styles.rowBetween}>
              <Checkbox checked={checked} onChange={setChecked} label="Checkbox" />
              <Switch value={switched} onValueChange={setSwitched} />
            </View>
            <View style={styles.wrapRow}>
              <FilterChip label="Selected" selected onPress={() => {}} />
              <FilterChip label="Unselected" onPress={() => {}} />
              <TagChip label="coffee-run" selected onPress={() => {}} />
              <TagChip label="essential" onPress={() => {}} />
            </View>
          </AppCard>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Finance Components" />
          <BalanceCard
            totalBalance={124820.5}
            availableBalance={86320.5}
            reservedBalance={38500}
          />
          <PeriodSelector value={period} onChange={setPeriod} />
          <FinancialSummaryCard income={60500} expenses={19879.5} />
          <DateGroupHeader
            date="2026-12-11"
            count={2}
            incomeTotal={18500}
            expenseTotal={2135.5}
          />
          <CurrencyText amount={4250} showSign toneBySign variant="h3" />
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Overlays & States" />
          <View style={styles.wrapRow}>
            <AppButton title="Open Sheet" variant="secondary" onPress={() => setSheetOpen(true)} />
            <AppButton title="Open Confirm" variant="outline" onPress={() => setConfirmOpen(true)} />
          </View>
          <AppCard variant="outlined" padding="sm">
            <LoadingState message="Syncing preview..." />
          </AppCard>
          <AppCard variant="outlined" padding="sm">
            <EmptyState
              title="No records yet"
              description="Tap + to add your first entry."
            />
          </AppCard>
          <AppCard variant="outlined" padding="sm">
            <ErrorState
              title="Preview Error State"
              message="Sample recoverable error card."
              onRetry={() => {}}
            />
          </AppCard>
        </View>
      </View>

      <AppSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Sample Bottom Sheet"
        subtitle="Lavender Cloud overlay"
      >
        <AppText variant="body" tone="muted" style={{ color: colors.textMuted }}>
          Reusable bottom sheet container with keyboard avoidance and safe-area support.
        </AppText>
      </AppSheet>

      <ConfirmDialog
        visible={confirmOpen}
        title="Sample Confirmation"
        message="Confirm dialogs use AppModal with consistent action buttons."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
