import { FlashList } from '@shopify/flash-list';
import { format } from 'date-fns';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  FinanceDataGrid,
  GridColumnConfig,
  GridRowData,
} from '../../components/data-grid';
import {
  DateGroupHeader,
  TransactionCard,
  TransactionRow,
} from '../../components/finance';
import { AppScreen, ScreenHeader } from '../../components/layout';
import {
  EmptyState,
  FilterChip,
  SearchInput,
  SegmentedControl,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { JournalViewMode, Transaction, TransactionType } from '../../types/finance';

type JournalFilter = 'all' | TransactionType;

type ListItem =
  | { kind: 'header'; id: string; date: string; count: number; income: number; expense: number }
  | { kind: 'tx'; id: string; transaction: Transaction };

export function JournalScreen() {
  const { spacing } = useTheme();
  const defaultView = usePreferencesStore((s) => s.defaultJournalView);
  const [viewMode, setViewMode] = useState<JournalViewMode>(defaultView);
  const [filter, setFilter] = useState<JournalFilter>('all');
  const [search, setSearch] = useState('');
  const [collapsedDates, setCollapsedDates] = useState<Record<string, boolean>>({});

  const transactions = useFinanceStore((s) => s.transactions);
  const categories = useFinanceStore((s) => s.categories);
  const subcategories = useFinanceStore((s) => s.subcategories);
  const allWallets = useFinanceStore((s) => s.wallets);
  const wallets = useMemo(() => allWallets.filter((w) => !w.archived), [allWallets]);
  const addTransactionsBulk = useFinanceStore((s) => s.addTransactionsBulk);

  useEffect(() => {
    setViewMode(defaultView);
  }, [defaultView]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (filter !== 'all' && tx.type !== filter) return false;
        if (!q) return true;
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.description.toLowerCase().includes(q) ||
          tx.categoryName.toLowerCase().includes(q) ||
          (tx.subcategoryName?.toLowerCase().includes(q) ?? false) ||
          tx.walletName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, filter, search]);

  const groupedListItems = useMemo<ListItem[]>(() => {
    const byDate = new Map<string, Transaction[]>();
    filteredTransactions.forEach((tx) => {
      const list = byDate.get(tx.date) ?? [];
      list.push(tx);
      byDate.set(tx.date, list);
    });

    const items: ListItem[] = [];
    Array.from(byDate.entries()).forEach(([date, list]) => {
      const income = list
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
      const expense = list
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);

      items.push({
        kind: 'header',
        id: `hdr-${date}`,
        date,
        count: list.length,
        income,
        expense,
      });

      if (!collapsedDates[date]) {
        list.forEach((tx) => {
          items.push({ kind: 'tx', id: tx.id, transaction: tx });
        });
      }
    });

    return items;
  }, [filteredTransactions, collapsedDates]);

  const toggleDate = (date: string) => {
    setCollapsedDates((prev) => ({ ...prev, [date]: !prev[date] }));
  };

  const gridColumns = useMemo<GridColumnConfig[]>(
    () => [
      {
        key: 'date',
        title: 'Date',
        width: 108,
        type: 'date',
        required: true,
        placeholder: 'YYYY-MM-DD',
      },
      {
        key: 'title',
        title: 'Description',
        width: 165,
        type: 'text',
        required: true,
        placeholder: 'Entry title',
      },
      {
        key: 'amount',
        title: 'Amount',
        width: 105,
        type: 'number',
        required: true,
        align: 'right',
        placeholder: '0.00',
      },
      {
        key: 'categoryName',
        title: 'Category',
        width: 145,
        type: 'select',
        required: true,
        options: categories.map((c) => ({ label: c.name, value: c.name })),
      },
      {
        key: 'subcategoryName',
        title: 'Subcategory',
        width: 140,
        type: 'select',
        options: subcategories.map((s) => ({ label: s.name, value: s.name })),
      },
      {
        key: 'walletName',
        title: 'Wallet',
        width: 130,
        type: 'select',
        required: true,
        options: wallets.map((w) => ({ label: w.name, value: w.name })),
      },
    ],
    [categories, subcategories, wallets]
  );

  const gridInitialRows = useMemo<GridRowData[]>(
    () =>
      filteredTransactions.map((tx) => ({
        id: tx.id,
        date: tx.date,
        title: tx.title,
        amount: String(tx.amount),
        categoryName: tx.categoryName,
        subcategoryName: tx.subcategoryName ?? '',
        walletName: tx.walletName,
      })),
    [filteredTransactions]
  );

  return (
    <AppScreen edges={['top']}>
      <ScreenHeader
        title="Journal"
        subtitle={`${filteredTransactions.length} entries`}
      />

      <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
        <SegmentedControl
          value={viewMode}
          onChange={setViewMode}
          options={[
            { label: 'Feed', value: 'feed' },
            { label: 'Compact', value: 'compact' },
            { label: 'Sheet', value: 'sheet' },
          ]}
        />

        <SearchInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search title, category, subcategory, or wallet..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { key: 'all', label: 'All Activity' },
              { key: 'expense', label: 'Expenses' },
              { key: 'income', label: 'Income' },
              { key: 'transfer', label: 'Transfers' },
            ] as { key: JournalFilter; label: string }[]
          ).map((f) => (
            <FilterChip
              key={f.key}
              label={f.label}
              selected={filter === f.key}
              onPress={() => setFilter(f.key)}
            />
          ))}
        </ScrollView>
      </View>

      {viewMode === 'sheet' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 108 }}
        >
          <FinanceDataGrid
            title="Journal Sheet"
            columns={gridColumns}
            initialRows={gridInitialRows}
            createEmptyRow={() => ({
              id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              date: format(new Date(), 'yyyy-MM-dd'),
              title: '',
              amount: '',
              categoryName: categories[0]?.name ?? 'Food & Beverages',
              subcategoryName: '',
              walletName: wallets[0]?.name ?? 'Cloud Bank',
            })}
            onSaveAll={(rows) => {
              const newDrafts = rows
                .filter((r) => !transactions.some((t) => t.id === r.id))
                .map((r) => {
                  const cat = categories.find((c) => c.name === r.categoryName);
                  const sub = subcategories.find(
                    (s) => s.name === r.subcategoryName && s.parentId === cat?.id
                  );
                  const wallet = wallets.find((w) => w.name === r.walletName);
                  return {
                    type: (cat?.type ?? 'expense') as TransactionType,
                    amount: Number(r.amount) || 0,
                    title: String(r.title || 'Sheet Entry'),
                    description: 'Added via Journal Sheet view',
                    categoryId: cat?.id ?? 'cat-food',
                    categoryName: String(r.categoryName || 'Food & Beverages'),
                    subcategoryId: sub?.id,
                    subcategoryName: sub?.name,
                    walletId: wallet?.id ?? wallets[0]?.id ?? 'w-main',
                    walletName: String(r.walletName || 'Cloud Bank'),
                    date: String(r.date || format(new Date(), 'yyyy-MM-dd')),
                  };
                });
              if (newDrafts.length > 0) {
                addTransactionsBulk(newDrafts);
              }
            }}
          />
        </ScrollView>
      ) : groupedListItems.length === 0 ? (
        <EmptyState
          title="No matching entries"
          description="Try clearing your search or switching activity filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setFilter('all');
            setSearch('');
          }}
        />
      ) : (
        <FlashList
          data={groupedListItems}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 108 }}
          getItemType={(item) => item.kind}
          renderItem={({ item }) => {
            if (item.kind === 'header') {
              return (
                <View style={{ marginTop: spacing.sm, marginBottom: spacing.xs }}>
                  <DateGroupHeader
                    date={item.date}
                    count={item.count}
                    incomeTotal={item.income}
                    expenseTotal={item.expense}
                    collapsed={Boolean(collapsedDates[item.date])}
                    onToggle={() => toggleDate(item.date)}
                  />
                </View>
              );
            }

            if (viewMode === 'compact') {
              return <TransactionRow transaction={item.transaction} showDivider />;
            }

            return (
              <View style={{ marginBottom: spacing.sm }}>
                <TransactionCard transaction={item.transaction} />
              </View>
            );
          }}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
});
