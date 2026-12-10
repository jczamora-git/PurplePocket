import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  Calendar as CalendarIcon,
  FileText,
  Landmark,
  Plus,
  Repeat,
  Wallet as WalletIcon,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  FinanceDataGrid,
  GridColumnConfig,
  GridRowData,
} from '../../components/data-grid';
import {
  CurrencyText,
  QuickActionTile,
  TransactionRow,
  WalletCard,
  WalletSelector,
} from '../../components/finance';
import { AppScreen, KeyboardAwareForm, ScreenHeader, SectionHeader } from '../../components/layout';
import {
  AppButton,
  AppCard,
  AppInput,
  AppSheet,
  AppText,
  DatePicker,
  FilterChip,
  MoneyInput,
  SegmentedControl,
  StatusBadge,
  getToneForMoneyStatus,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useUIStore } from '../../stores/useUIStore';
import { useTheme } from '../../theme';
import { BillPayable, ExpectedIncome } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { CreateWalletSheet, WalletDetailsSheet } from './WalletManagerSheets';

type MoneySection = 'overview' | 'incoming' | 'bills' | 'wallets';
type MoneyView = 'cards' | 'sheet' | 'calendar';

export function MoneyScreen() {
  const router = useRouter();
  const { colors, radii, shadows, spacing, isDark } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const openQuickAddForm = useUIStore((s) => s.openQuickAddForm);
  const walletCardWidth =
    windowWidth < 350 ? windowWidth - 32 : Math.floor((windowWidth - 32 - 10) / 2);

  const [section, setSection] = useState<MoneySection>('overview');
  const [viewMode, setViewMode] = useState<MoneyView>('cards');
  const [featuredWalletId, setFeaturedWalletId] = useState<string | null>(null);
  const [selectedIncome, setSelectedIncome] = useState<ExpectedIncome | null>(null);
  const [selectedBill, setSelectedBill] = useState<BillPayable | null>(null);
  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);
  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [addIncomingOpen, setAddIncomingOpen] = useState(false);

  const [newIncTitle, setNewIncTitle] = useState('');
  const [newIncSource, setNewIncSource] = useState('');
  const [newIncAmount, setNewIncAmount] = useState('');
  const [newIncDate, setNewIncDate] = useState<string | undefined>(undefined);
  const [newIncWallet, setNewIncWallet] = useState('w-main');

  const allWallets = useFinanceStore((s) => s.wallets);
  const activeWallets = useMemo(() => allWallets.filter((w) => !w.archived), [allWallets]);
  const archivedWallets = useMemo(() => allWallets.filter((w) => Boolean(w.archived)), [allWallets]);
  const wallets = activeWallets;
  const expectedIncome = useFinanceStore((s) => s.expectedIncome);
  const bills = useFinanceStore((s) => s.bills);
  const transactions = useFinanceStore((s) => s.transactions);
  const addExpectedIncome = useFinanceStore((s) => s.addExpectedIncome);

  const featuredWallet = useMemo(
    () => wallets.find((w) => w.id === featuredWalletId) ?? wallets[0],
    [wallets, featuredWalletId]
  );

  const featuredTransactions = useMemo(() => {
    if (!featuredWallet) return transactions.slice(0, 4);
    const matching = transactions.filter(
      (t) => t.walletId === featuredWallet.id || t.toWalletId === featuredWallet.id
    );
    return (matching.length > 0 ? matching : transactions).slice(0, 4);
  }, [transactions, featuredWallet]);
  const updateExpectedIncome = useFinanceStore((s) => s.updateExpectedIncome);
  const updateBill = useFinanceStore((s) => s.updateBill);

  const summary = useMemo(() => {
    const totalWallets = wallets.reduce((s, w) => s + w.balance, 0);
    const pendingIncoming = expectedIncome
      .filter((i) => i.status !== 'received')
      .reduce((s, i) => s + (i.amount - i.receivedAmount), 0);
    const unpaidBills = bills
      .filter((b) => b.status !== 'paid')
      .reduce((s, b) => s + b.amount, 0);
    return { totalWallets, pendingIncoming, unpaidBills };
  }, [wallets, expectedIncome, bills]);

  const sheetColumns = useMemo<GridColumnConfig[]>(() => {
    if (section === 'bills') {
      return [
        { key: 'title', title: 'Bill', width: 150, type: 'text', required: true },
        { key: 'payee', title: 'Payee', width: 130, type: 'text', required: true },
        { key: 'amount', title: 'Amount', width: 100, type: 'number', required: true, align: 'right' },
        { key: 'dueDate', title: 'Due Date', width: 110, type: 'date', required: true },
        {
          key: 'status',
          title: 'Status',
          width: 120,
          type: 'select',
          options: [
            { label: 'Upcoming', value: 'upcoming' },
            { label: 'Overdue', value: 'overdue' },
            { label: 'Paid', value: 'paid' },
          ],
        },
      ];
    }
    return [
      { key: 'title', title: 'Expected Income', width: 160, type: 'text', required: true },
      { key: 'source', title: 'Source', width: 130, type: 'text', required: true },
      { key: 'amount', title: 'Amount', width: 100, type: 'number', required: true, align: 'right' },
      { key: 'expectedDate', title: 'Expected Date', width: 115, type: 'date', placeholder: 'Optional' },
      {
        key: 'status',
        title: 'Status',
        width: 140,
        type: 'select',
        options: [
          { label: 'Pending', value: 'pending' },
          { label: 'Partially Received', value: 'partially_received' },
          { label: 'Received', value: 'received' },
        ],
      },
    ];
  }, [section]);

  const sheetRows = useMemo<GridRowData[]>(() => {
    if (section === 'bills') {
      return bills.map((b) => ({
        id: b.id,
        title: b.title,
        payee: b.payee,
        amount: String(b.amount),
        dueDate: b.dueDate,
        status: b.status,
      }));
    }
    return expectedIncome.map((i) => ({
      id: i.id,
      title: i.title,
      source: i.source,
      amount: String(i.amount),
      expectedDate: i.expectedDate ?? '',
      status: i.status,
    }));
  }, [section, bills, expectedIncome]);

  const scheduledIncoming = expectedIncome.filter((i) => Boolean(i.expectedDate));
  const unscheduledIncoming = expectedIncome.filter((i) => !i.expectedDate);

  const calendarItems = useMemo(() => {
    const dated: { id: string; date: string; title: string; amount: number; kind: 'bill' | 'income'; status: any }[] = [];
    bills.forEach((b) =>
      dated.push({ id: b.id, date: b.dueDate, title: b.title, amount: -b.amount, kind: 'bill', status: b.status })
    );
    expectedIncome.forEach((i) => {
      if (i.expectedDate) {
        dated.push({ id: i.id, date: i.expectedDate, title: i.title, amount: i.amount, kind: 'income', status: i.status });
      }
    });
    return dated.sort((a, b) => a.date.localeCompare(b.date));
  }, [bills, expectedIncome]);

  const handleSaveNewIncoming = () => {
    const amt = Number(newIncAmount);
    if (!newIncTitle.trim() || Number.isNaN(amt) || amt <= 0) return;
    const wallet = wallets.find((w) => w.id === newIncWallet);
    addExpectedIncome({
      title: newIncTitle.trim(),
      source: newIncSource.trim() || 'Client / Source',
      amount: amt,
      receivedAmount: 0,
      expectedDate: newIncDate,
      walletId: wallet?.id ?? 'w-main',
      walletName: wallet?.name ?? 'Cloud Bank',
      status: 'pending',
    });
    setNewIncTitle('');
    setNewIncSource('');
    setNewIncAmount('');
    setNewIncDate(undefined);
    setAddIncomingOpen(false);
  };

  return (
    <AppScreen scrollable>
      <ScreenHeader
        title="Money"
        subtitle="Wallets, bills & expected income"
        rightSlot={
          section === 'wallets' ? (
            <AppButton
              title="Add Wallet"
              size="sm"
              variant="secondary"
              leftIcon={<Plus size={14} color={colors.textPrimary} />}
              onPress={() => setAddWalletOpen(true)}
            />
          ) : (
            <AppButton
              title="Incoming"
              size="sm"
              variant="secondary"
              leftIcon={<Plus size={14} color={colors.textPrimary} />}
              onPress={() => setAddIncomingOpen(true)}
            />
          )
        }
      />

      <View style={{ gap: spacing.md }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(
            [
              { key: 'overview', label: 'Overview' },
              { key: 'incoming', label: 'Incoming Money' },
              { key: 'bills', label: 'Bills & Payables' },
              { key: 'wallets', label: 'Wallets' },
            ] as { key: MoneySection; label: string }[]
          ).map((tab) => (
            <FilterChip
              key={tab.key}
              label={tab.label}
              selected={section === tab.key}
              onPress={() => setSection(tab.key)}
            />
          ))}
        </ScrollView>

        {section !== 'wallets' ? (
          <SegmentedControl
            size="sm"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { label: 'Cards', value: 'cards' },
              { label: 'Sheet', value: 'sheet' },
              { label: 'Calendar', value: 'calendar' },
            ]}
          />
        ) : null}

        {viewMode === 'sheet' && section !== 'wallets' ? (
          <FinanceDataGrid
            title={section === 'bills' ? 'Bills & Payables Sheet' : 'Expected Income Sheet'}
            columns={sheetColumns}
            initialRows={sheetRows}
            createEmptyRow={() => ({
              id: `m-draft-${Date.now()}`,
              title: '',
              payee: '',
              source: '',
              amount: '',
              dueDate: format(new Date(), 'yyyy-MM-dd'),
              expectedDate: '',
              status: section === 'bills' ? 'upcoming' : 'pending',
            })}
          />
        ) : viewMode === 'calendar' && section !== 'wallets' ? (
          <View style={{ gap: spacing.sm }}>
            <SectionHeader
              title="Scheduled Cash Flow"
              subtitle="Items with optional/no dates appear in Cards view"
            />
            {calendarItems.map((item) => {
              const badge = getToneForMoneyStatus(item.status);
              return (
                <AppCard key={item.id} variant="elevated" padding="sm">
                  <View style={styles.rowBetween}>
                    <View style={[styles.rowCenter, { flex: 1, minWidth: 0, marginRight: spacing.sm }]}>
                      <CalendarIcon size={16} color={colors.primary} style={{ flexShrink: 0 }} />
                      <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
                        <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                          {item.title}
                        </AppText>
                        <AppText variant="caption" tone="muted" numberOfLines={1}>
                          {formatDisplayDate(item.date, dateFormat)}
                        </AppText>
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                      <CurrencyText amount={item.amount} showSign toneBySign variant="bodySemiBold" />
                      <StatusBadge label={badge.label} tone={badge.tone} />
                    </View>
                  </View>
                </AppCard>
              );
            })}
          </View>
        ) : (
          <View style={{ gap: spacing.sectionGap }}>
            {section === 'overview' ? (
              <View style={{ gap: spacing.md }}>
                {/* Featured Wallet Card */}
                {featuredWallet ? (
                  <Pressable
                    onPress={() => setSelectedWalletId(featuredWallet.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Manage ${featuredWallet.name}`}
                  >
                    <LinearGradient
                      colors={[
                        colors.gradientFeaturedStart,
                        colors.gradientFeaturedMid,
                        colors.gradientFeaturedEnd,
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[
                        styles.featuredWallet,
                        isDark ? shadows.none : shadows.card,
                        { borderRadius: radii.xl, padding: spacing.xl },
                      ]}
                    >
                      <View pointerEvents="none" style={styles.decorOrb} />
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, minWidth: 0, marginRight: spacing.sm }}>
                          <AppText
                            variant="captionMedium"
                            style={{ color: 'rgba(244, 242, 255, 0.8)' }}
                            numberOfLines={1}
                          >
                            {featuredWallet.institution ?? featuredWallet.type.toUpperCase()}
                          </AppText>
                          <AppText
                            variant="h3"
                            style={{ color: '#FFFFFF', marginTop: 2 }}
                            numberOfLines={1}
                          >
                            {featuredWallet.name}
                          </AppText>
                        </View>
                        <View
                          style={[
                            styles.featuredIconWrap,
                            { borderRadius: radii.pill },
                          ]}
                        >
                          <Landmark size={18} color="#FFFFFF" />
                        </View>
                      </View>

                      <View style={{ marginTop: spacing.lg }}>
                        <AppText
                          variant="caption"
                          style={{ color: 'rgba(244, 242, 255, 0.78)' }}
                        >
                          Available Balance
                        </AppText>
                        <CurrencyText
                          amount={Math.max(
                            0,
                            featuredWallet.balance - featuredWallet.reservedBalance
                          )}
                          variant="display"
                          style={{ color: '#FFFFFF', marginTop: 2 }}
                        />
                        {featuredWallet.reservedBalance > 0 ? (
                          <AppText
                            variant="caption"
                            style={{
                              color: 'rgba(244, 242, 255, 0.78)',
                              marginTop: 4,
                            }}
                          >
                            Total{' '}
                            <CurrencyText
                              amount={featuredWallet.balance}
                              variant="captionMedium"
                              style={{ color: '#FFFFFF' }}
                            />
                          </AppText>
                        ) : null}
                      </View>
                    </LinearGradient>
                  </Pressable>
                ) : null}

                {/* Wallet Switcher Pills */}
                {wallets.length > 1 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                  >
                    {wallets.map((w) => (
                      <FilterChip
                        key={w.id}
                        label={w.name}
                        selected={featuredWallet?.id === w.id}
                        onPress={() => setFeaturedWalletId(w.id)}
                      />
                    ))}
                  </ScrollView>
                ) : null}

                {/* Compact Account Summary Strip */}
                <AppCard variant="outlined" padding="md">
                  <View style={styles.summaryStrip}>
                    <View style={styles.summaryCol}>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>
                        All Wallets
                      </AppText>
                      <CurrencyText
                        amount={summary.totalWallets}
                        compact
                        variant="bodySemiBold"
                        style={{ marginTop: 3 }}
                      />
                    </View>
                    <View style={[styles.stripDivider, { backgroundColor: colors.divider }]} />
                    <View style={styles.summaryCol}>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>
                        Incoming
                      </AppText>
                      <CurrencyText
                        amount={summary.pendingIncoming}
                        compact
                        tone="income"
                        variant="bodySemiBold"
                        style={{ marginTop: 3 }}
                      />
                    </View>
                    <View style={[styles.stripDivider, { backgroundColor: colors.divider }]} />
                    <View style={styles.summaryCol}>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>
                        Bills Due
                      </AppText>
                      <CurrencyText
                        amount={summary.unpaidBills}
                        compact
                        tone="expense"
                        variant="bodySemiBold"
                        style={{ marginTop: 3 }}
                      />
                    </View>
                  </View>
                </AppCard>

                {/* Wallet Actions */}
                <View style={styles.walletActionsRow}>
                  <QuickActionTile
                    label="Add Money"
                    tintBg={colors.surface}
                    icon={<ArrowDownLeft size={20} color={colors.income} />}
                    onPress={() => openQuickAddForm('income')}
                  />
                  <QuickActionTile
                    label="Transfer"
                    tintBg={colors.primarySoft}
                    icon={<Repeat size={20} color={colors.primary} />}
                    onPress={() => openQuickAddForm('transfer')}
                  />
                  <QuickActionTile
                    label="Bills"
                    tintBg={colors.surface}
                    icon={<FileText size={20} color={colors.warning} />}
                    onPress={() => setSection('bills')}
                  />
                  <QuickActionTile
                    label="New Wallet"
                    tintBg={colors.surface}
                    icon={<WalletIcon size={20} color={colors.textPrimary} />}
                    onPress={() => setAddWalletOpen(true)}
                  />
                </View>

                {/* Transaction History */}
                <View>
                  <SectionHeader
                    title="Transaction History"
                    actionLabel="See All"
                    onActionPress={() => router.push('/(tabs)/journal')}
                  />
                  <AppCard variant="outlined" padding="none" style={{ overflow: 'hidden' }}>
                    {featuredTransactions.map((tx, idx) => (
                      <TransactionRow
                        key={tx.id}
                        transaction={tx}
                        showDivider={idx < featuredTransactions.length - 1}
                        onPress={() => router.push('/(tabs)/journal')}
                      />
                    ))}
                  </AppCard>
                </View>
              </View>
            ) : null}

            {(section === 'overview' || section === 'incoming') && (
              <View style={{ gap: spacing.sm }}>
                <SectionHeader title="Incoming Money" subtitle="Scheduled expectations" />
                {scheduledIncoming.map((inc) => {
                  const badge = getToneForMoneyStatus(inc.status);
                  return (
                    <AppCard
                      key={inc.id}
                      variant="elevated"
                      padding="md"
                      onPress={() => setSelectedIncome(inc)}
                    >
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, minWidth: 0, marginRight: spacing.sm }}>
                          <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                            {inc.title}
                          </AppText>
                          <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                            {inc.source} · {inc.walletName}
                          </AppText>
                          <AppText variant="caption" tone="subtle" numberOfLines={1} style={{ marginTop: 2 }}>
                            Expected {formatDisplayDate(inc.expectedDate, dateFormat)}
                          </AppText>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                          <CurrencyText amount={inc.amount} tone="income" variant="h3" />
                          <StatusBadge label={badge.label} tone={badge.tone} />
                        </View>
                      </View>
                    </AppCard>
                  );
                })}

                {unscheduledIncoming.length > 0 ? (
                  <>
                    <SectionHeader
                      title="Unscheduled"
                      subtitle="Expected income without a fixed date"
                      style={{ marginTop: spacing.sm }}
                    />
                    {unscheduledIncoming.map((inc) => {
                      const badge = getToneForMoneyStatus(inc.status);
                      return (
                        <AppCard
                          key={inc.id}
                          variant="outlined"
                          padding="md"
                          onPress={() => setSelectedIncome(inc)}
                        >
                          <View style={styles.rowBetween}>
                            <View style={{ flex: 1, minWidth: 0, marginRight: spacing.sm }}>
                              <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                                {inc.title}
                              </AppText>
                              <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                                {inc.source} · {inc.walletName}
                              </AppText>
                              <AppText variant="caption" tone="subtle" numberOfLines={1} style={{ marginTop: 2 }}>
                                Unscheduled (no fixed date)
                              </AppText>
                            </View>
                            <View style={{ alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                              <CurrencyText amount={inc.amount} tone="income" variant="h3" />
                              <StatusBadge label={badge.label} tone={badge.tone} />
                            </View>
                          </View>
                        </AppCard>
                      );
                    })}
                  </>
                ) : null}
              </View>
            )}

            {(section === 'overview' || section === 'bills') && (
              <View style={{ gap: spacing.sm }}>
                <SectionHeader title="Bills & Payables" />
                {bills.map((bill) => {
                  const badge = getToneForMoneyStatus(bill.status);
                  return (
                    <AppCard
                      key={bill.id}
                      variant="elevated"
                      padding="md"
                      onPress={() => setSelectedBill(bill)}
                    >
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, minWidth: 0, marginRight: spacing.sm }}>
                          <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
                            {bill.title}
                          </AppText>
                          <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
                            {bill.payee} · {bill.walletName}
                          </AppText>
                          <AppText variant="caption" tone="subtle" numberOfLines={1} style={{ marginTop: 2 }}>
                            Due {formatDisplayDate(bill.dueDate, dateFormat)}
                          </AppText>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                          <CurrencyText amount={bill.amount} variant="h3" />
                          <StatusBadge label={badge.label} tone={badge.tone} />
                        </View>
                      </View>
                    </AppCard>
                  );
                })}
              </View>
            )}

            {(section === 'overview' || section === 'wallets') && (
              <View style={{ gap: spacing.sm }}>
                <SectionHeader
                  title="Wallets"
                  subtitle={`${activeWallets.length} active accounts`}
                  actionLabel="+ Add Wallet"
                  onActionPress={() => setAddWalletOpen(true)}
                />
                <View style={styles.walletGrid}>
                  {activeWallets.map((w) => (
                    <WalletCard
                      key={w.id}
                      wallet={w}
                      style={{ width: walletCardWidth }}
                      onPress={() => setSelectedWalletId(w.id)}
                    />
                  ))}
                </View>

                {archivedWallets.length > 0 ? (
                  <>
                    <SectionHeader
                      title="Archived Wallets"
                      subtitle="Excluded from new entry selectors"
                      style={{ marginTop: spacing.sm }}
                    />
                    <View style={styles.walletGrid}>
                      {archivedWallets.map((w) => (
                        <WalletCard
                          key={w.id}
                          wallet={w}
                          style={{
                            width: walletCardWidth,
                            opacity: 0.7,
                          }}
                          onPress={() => setSelectedWalletId(w.id)}
                        />
                      ))}
                    </View>
                  </>
                ) : null}
              </View>
            )}
          </View>
        )}
      </View>

      <AppSheet
        visible={selectedIncome !== null}
        onClose={() => setSelectedIncome(null)}
        title={selectedIncome?.title ?? 'Incoming Detail'}
        subtitle={selectedIncome?.source}
      >
        {selectedIncome ? (
          <View style={{ gap: spacing.md }}>
            <View style={styles.rowBetween}>
              <AppText variant="body" tone="muted">Expected Amount</AppText>
              <CurrencyText amount={selectedIncome.amount} tone="income" variant="h2" />
            </View>
            <View style={styles.rowBetween}>
              <AppText variant="body" tone="muted">Received So Far</AppText>
              <CurrencyText amount={selectedIncome.receivedAmount} variant="h3" />
            </View>
            <View style={styles.rowBetween}>
              <AppText variant="body" tone="muted">Expected Date</AppText>
              <AppText variant="bodyMedium">
                {formatDisplayDate(selectedIncome.expectedDate, dateFormat)}
              </AppText>
            </View>
            {selectedIncome.notes ? (
              <AppText variant="caption" tone="muted">
                {selectedIncome.notes}
              </AppText>
            ) : null}
            <View style={{ gap: spacing.xs, marginTop: spacing.sm }}>
              <AppText variant="captionMedium" tone="muted">
                Update Status (Session Prototype)
              </AppText>
              <View style={[styles.chipRow, { flexWrap: 'wrap' }]}>
                {(
                  [
                    { key: 'pending', label: 'Pending' },
                    { key: 'partially_received', label: 'Partially Received' },
                    { key: 'received', label: 'Received' },
                  ] as const
                ).map((st) => (
                  <FilterChip
                    key={st.key}
                    label={st.label}
                    selected={selectedIncome.status === st.key}
                    onPress={() => {
                      const receivedAmount =
                        st.key === 'received'
                          ? selectedIncome.amount
                          : st.key === 'pending'
                          ? 0
                          : Math.round(selectedIncome.amount * 0.5);
                      updateExpectedIncome(selectedIncome.id, {
                        status: st.key,
                        receivedAmount,
                      });
                      setSelectedIncome({
                        ...selectedIncome,
                        status: st.key,
                        receivedAmount,
                      });
                    }}
                  />
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </AppSheet>

      <AppSheet
        visible={selectedBill !== null}
        onClose={() => setSelectedBill(null)}
        title={selectedBill?.title ?? 'Bill Detail'}
        subtitle={selectedBill?.payee}
      >
        {selectedBill ? (
          <View style={{ gap: spacing.md }}>
            <View style={styles.rowBetween}>
              <AppText variant="body" tone="muted">Amount Due</AppText>
              <CurrencyText amount={selectedBill.amount} variant="h2" />
            </View>
            <View style={styles.rowBetween}>
              <AppText variant="body" tone="muted">Due Date</AppText>
              <AppText variant="bodyMedium">
                {formatDisplayDate(selectedBill.dueDate, dateFormat)}
              </AppText>
            </View>
            <View style={[styles.chipRow, { flexWrap: 'wrap' }]}>
              {(
                [
                  { key: 'upcoming', label: 'Upcoming' },
                  { key: 'overdue', label: 'Overdue' },
                  { key: 'paid', label: 'Paid' },
                ] as const
              ).map((st) => (
                <FilterChip
                  key={st.key}
                  label={st.label}
                  selected={selectedBill.status === st.key}
                  onPress={() => {
                    updateBill(selectedBill.id, { status: st.key });
                    setSelectedBill({ ...selectedBill, status: st.key });
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}
      </AppSheet>

      <AppSheet
        visible={addIncomingOpen}
        onClose={() => setAddIncomingOpen(false)}
        title="Add Expected Income"
        subtitle="Optional target date supported"
      >
        <KeyboardAwareForm>
          <AppInput
            label="Title"
            placeholder="e.g. Q4 Consulting Fee"
            value={newIncTitle}
            onChangeText={setNewIncTitle}
          />
          <AppInput
            label="Source"
            placeholder="e.g. Client Name"
            value={newIncSource}
            onChangeText={setNewIncSource}
          />
          <MoneyInput
            label="Expected Amount"
            value={newIncAmount}
            onChangeText={setNewIncAmount}
          />
          <DatePicker
            label="Expected Date (Optional)"
            value={newIncDate}
            allowClear
            placeholder="Flexible / No fixed date"
            onChange={setNewIncDate}
          />
          <WalletSelector
            label="Destination Wallet"
            selectedId={newIncWallet}
            onSelect={setNewIncWallet}
          />
          <AppButton title="Save Expected Income" onPress={handleSaveNewIncoming} fullWidth />
        </KeyboardAwareForm>
      </AppSheet>
      <CreateWalletSheet
        visible={addWalletOpen}
        onClose={() => setAddWalletOpen(false)}
      />
      <WalletDetailsSheet
        walletId={selectedWalletId}
        onClose={() => setSelectedWalletId(null)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
  },
  featuredWallet: {
    overflow: 'hidden',
    position: 'relative',
  },
  decorOrb: {
    position: 'absolute',
    right: -24,
    bottom: -36,
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  featuredIconWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    flexShrink: 0,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  stripDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    marginHorizontal: 8,
  },
  walletActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  walletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
});
