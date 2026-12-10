import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Repeat,
  Target,
} from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { QuickAddActionType, useUIStore } from '../../stores/useUIStore';
import { useTheme } from '../../theme';
import { CategorySelector, WalletSelector } from '../finance';
import {
  AppSheetHost,
  SheetFormContainer,
  SheetOptionRow,
} from '../sheet';
import { AppButton, AppInput, DatePicker, MoneyInput } from '../ui';

const txSchema = z.object({
  amount: z.string().refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
    message: 'Enter a valid amount greater than 0',
  }),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  walletId: z.string().min(1, 'Select a wallet'),
  toWalletId: z.string().optional(),
  categoryId: z.string().optional(),
  subcategoryId: z.string().optional(),
  date: z.string().min(1),
});

type TxFormValues = z.infer<typeof txSchema>;

const billSchema = z.object({
  title: z.string().min(1, 'Bill title is required'),
  payee: z.string().min(1, 'Payee is required'),
  amount: z.string().refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
    message: 'Enter a valid amount',
  }),
  dueDate: z.string().min(1, 'Due date is required'),
  walletId: z.string().min(1),
});

type BillFormValues = z.infer<typeof billSchema>;

const planSchema = z.object({
  title: z.string().min(1, 'Plan title is required'),
  description: z.string().optional(),
  targetAmount: z.string().refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
    message: 'Enter a target amount',
  }),
  targetDate: z.string().optional(),
});

type PlanFormValues = z.infer<typeof planSchema>;

export function QuickAddManager() {
  const { colors, radii } = useTheme();
  const {
    quickAddMenuOpen,
    activeQuickAddForm,
    closeQuickAddMenu,
    openQuickAddForm,
    closeQuickAddForm,
  } = useUIStore();

  const wallets = useFinanceStore((s) => s.wallets);
  const activeWallets = wallets.filter((w) => !w.archived);
  const categories = useFinanceStore((s) => s.categories);
  const subcategories = useFinanceStore((s) => s.subcategories);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const addBill = useFinanceStore((s) => s.addBill);
  const addPlan = useFinanceStore((s) => s.addPlan);

  const todayIso = format(new Date(), 'yyyy-MM-dd');

  const txForm = useForm<TxFormValues>({
    resolver: zodResolver(txSchema),
    defaultValues: {
      amount: '',
      title: '',
      description: '',
      walletId: activeWallets[0]?.id ?? '',
      toWalletId: activeWallets[1]?.id ?? '',
      categoryId: categories[0]?.id ?? '',
      subcategoryId: undefined,
      date: todayIso,
    },
  });

  const billForm = useForm<BillFormValues>({
    resolver: zodResolver(billSchema),
    defaultValues: {
      title: '',
      payee: '',
      amount: '',
      dueDate: todayIso,
      walletId: activeWallets[0]?.id ?? '',
    },
  });

  const planForm = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      title: '',
      description: '',
      targetAmount: '',
      targetDate: undefined,
    },
  });

  useEffect(() => {
    if (
      activeQuickAddForm === 'expense' ||
      activeQuickAddForm === 'income' ||
      activeQuickAddForm === 'transfer'
    ) {
      const matchingCat = categories.find((c) => c.type === activeQuickAddForm);
      txForm.reset({
        amount: '',
        title: '',
        description: '',
        walletId: activeWallets[0]?.id ?? '',
        toWalletId: activeWallets[1]?.id ?? '',
        categoryId: matchingCat?.id ?? '',
        subcategoryId: undefined,
        date: todayIso,
      });
    } else if (activeQuickAddForm === 'bill') {
      billForm.reset({
        title: '',
        payee: '',
        amount: '',
        dueDate: todayIso,
        walletId: activeWallets[0]?.id ?? '',
      });
    } else if (activeQuickAddForm === 'plan') {
      planForm.reset({
        title: '',
        description: '',
        targetAmount: '',
        targetDate: undefined,
      });
    }
  }, [activeQuickAddForm]);

  const menuActions: {
    key: QuickAddActionType;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ size?: number; color?: string }>;
    color: string;
    bg: string;
  }[] = [
    {
      key: 'expense',
      label: 'Add Expense',
      subtitle: 'Record an outgoing transaction',
      icon: ArrowUpRight,
      color: colors.expense,
      bg: colors.expenseSoft,
    },
    {
      key: 'income',
      label: 'Add Income',
      subtitle: 'Record incoming money',
      icon: ArrowDownLeft,
      color: colors.income,
      bg: colors.incomeSoft,
    },
    {
      key: 'bill',
      label: 'Add Bill',
      subtitle: 'Schedule a payable or recurring bill',
      icon: FileText,
      color: colors.warning,
      bg: colors.warningSoft,
    },
    {
      key: 'transfer',
      label: 'Transfer Money',
      subtitle: 'Move funds between wallets',
      icon: Repeat,
      color: colors.transfer,
      bg: colors.transferSoft,
    },
    {
      key: 'plan',
      label: 'Create Plan',
      subtitle: 'Start a goal with Plan A / B',
      icon: Target,
      color: colors.primary,
      bg: colors.primarySoft,
    },
  ];

  const handleSubmitTx = txForm.handleSubmit((values) => {
    const type =
      activeQuickAddForm === 'income'
        ? 'income'
        : activeQuickAddForm === 'transfer'
        ? 'transfer'
        : 'expense';

    const amountNum = Number(values.amount);
    const wallet = wallets.find((w) => w.id === values.walletId);
    const toWallet = wallets.find((w) => w.id === values.toWalletId);

    if (type === 'transfer') {
      if (!values.toWalletId || values.walletId === values.toWalletId) {
        txForm.setError('amount', { message: 'Select two different wallets for transfer.' });
        return;
      }
      if (wallet && amountNum > wallet.balance) {
        txForm.setError('amount', { message: 'Insufficient balance in source wallet.' });
        return;
      }
    }

    const cat = categories.find((c) => c.id === values.categoryId);
    const sub = subcategories.find((s) => s.id === values.subcategoryId);

    addTransaction({
      type,
      amount: amountNum,
      title: values.title.trim(),
      description: values.description?.trim() ?? '',
      categoryId: cat?.id ?? 'cat-transfer',
      categoryName: type === 'transfer' ? 'Wallet Transfer' : cat?.name ?? 'General',
      subcategoryId: type === 'transfer' ? undefined : sub?.id,
      subcategoryName: type === 'transfer' ? undefined : sub?.name,
      walletId: wallet?.id ?? '',
      walletName: wallet?.name ?? 'Wallet',
      toWalletId: type === 'transfer' ? toWallet?.id : undefined,
      toWalletName: type === 'transfer' ? toWallet?.name : undefined,
      date: values.date,
    });
    closeQuickAddForm();
  });

  const handleSubmitBill = billForm.handleSubmit((values) => {
    const wallet = wallets.find((w) => w.id === values.walletId);
    addBill({
      title: values.title.trim(),
      payee: values.payee.trim(),
      amount: Number(values.amount),
      dueDate: values.dueDate,
      walletId: wallet?.id ?? '',
      walletName: wallet?.name ?? 'Wallet',
      categoryName: 'Utilities',
      status: 'upcoming',
      recurring: 'monthly',
    });
    closeQuickAddForm();
  });

  const handleSubmitPlan = planForm.handleSubmit((values) => {
    const target = Number(values.targetAmount);
    addPlan({
      title: values.title.trim(),
      description: values.description?.trim() || 'Custom financial goal',
      targetAmount: target,
      savedAmount: 0,
      targetDate: values.targetDate,
      priority: 'medium',
      status: 'active',
      selectedAlternative: 'A',
      categoryName: 'Goal',
      alternatives: [
        {
          id: 'A',
          label: 'Plan A',
          title: 'Primary Approach',
          summary: 'Full target scope and standard timeline.',
          estimatedCost: target,
          timelineNote: 'Baseline plan',
        },
        {
          id: 'B',
          label: 'Plan B',
          title: 'Lean Alternative',
          summary: '25% lower cost option if needed.',
          estimatedCost: Math.round(target * 0.75),
          timelineNote: 'Faster completion',
        },
      ],
      tasks: [{ id: `pt-${Date.now()}`, title: 'Make initial deposit', completed: false }],
    });
    closeQuickAddForm();
  });

  const isTxForm =
    activeQuickAddForm === 'expense' ||
    activeQuickAddForm === 'income' ||
    activeQuickAddForm === 'transfer';

  const sheetVisible = quickAddMenuOpen || activeQuickAddForm !== null;

  const formTitle =
    activeQuickAddForm === 'expense'
      ? 'Add Expense'
      : activeQuickAddForm === 'income'
      ? 'Add Income'
      : activeQuickAddForm === 'transfer'
      ? 'Transfer Money'
      : activeQuickAddForm === 'bill'
      ? 'Add Bill'
      : activeQuickAddForm === 'plan'
      ? 'Create Financial Plan'
      : 'Quick Add';

  const formSubtitle =
    activeQuickAddForm === null
      ? 'Choose an entry type'
      : 'Single-sheet flow · preserves form state';

  const handleCloseAll = () => {
    closeQuickAddMenu();
    closeQuickAddForm();
  };

  return (
    <AppSheetHost
      visible={sheetVisible}
      onClose={handleCloseAll}
      title={formTitle}
      subtitle={formSubtitle}
      scrollable={activeQuickAddForm !== null}
    >
      {activeQuickAddForm === null ? (
        <View style={{ gap: 8 }}>
          {menuActions.map((item) => {
            const Icon = item.icon;
            return (
              <SheetOptionRow
                key={item.key}
                title={item.label}
                subtitle={item.subtitle}
                showChevron
                onPress={() => openQuickAddForm(item.key)}
                leading={
                  <View
                    style={[
                      styles.menuIcon,
                      { backgroundColor: item.bg, borderRadius: radii.sm },
                    ]}
                  >
                    <Icon size={18} color={item.color} />
                  </View>
                }
              />
            );
          })}
        </View>
      ) : null}

      {isTxForm ? (
        <SheetFormContainer>
          <Controller
            control={txForm.control}
            name="amount"
            render={({ field, fieldState }) => (
              <MoneyInput
                label="Amount"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={txForm.control}
            name="title"
            render={({ field, fieldState }) => (
              <AppInput
                label="Title"
                placeholder={
                  activeQuickAddForm === 'income'
                    ? 'e.g. Client Deposit'
                    : activeQuickAddForm === 'transfer'
                    ? 'e.g. Vault Savings'
                    : 'e.g. Matcha & Lunch'
                }
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={txForm.control}
            name="description"
            render={({ field }) => (
              <AppInput
                label="Journal Note (Optional)"
                placeholder="Add context or memo..."
                value={field.value}
                onChangeText={field.onChange}
                multiline
              />
            )}
          />
          <Controller
            control={txForm.control}
            name="walletId"
            render={({ field }) => (
              <WalletSelector
                label={activeQuickAddForm === 'transfer' ? 'From Wallet' : 'Wallet'}
                selectedId={field.value}
                onSelect={field.onChange}
              />
            )}
          />
          {activeQuickAddForm === 'transfer' ? (
            <Controller
              control={txForm.control}
              name="toWalletId"
              render={({ field }) => (
                <WalletSelector
                  label="To Wallet"
                  selectedId={field.value}
                  excludeId={txForm.watch('walletId')}
                  onSelect={field.onChange}
                />
              )}
            />
          ) : (
            <Controller
              control={txForm.control}
              name="categoryId"
              render={({ field }) => (
                <CategorySelector
                  typeFilter={activeQuickAddForm === 'income' ? 'income' : 'expense'}
                  selectedId={field.value}
                  selectedSubcategoryId={txForm.watch('subcategoryId')}
                  onSelect={(nextCatId) => {
                    field.onChange(nextCatId);
                    txForm.setValue('subcategoryId', undefined);
                  }}
                  onSelectSubcategory={(subId) => txForm.setValue('subcategoryId', subId)}
                />
              )}
            />
          )}
          <Controller
            control={txForm.control}
            name="date"
            render={({ field }) => (
              <DatePicker
                label="Date"
                value={field.value}
                onChange={(d) => field.onChange(d ?? todayIso)}
              />
            )}
          />
          <AppButton title={formTitle} onPress={() => handleSubmitTx()} fullWidth />
        </SheetFormContainer>
      ) : null}

      {activeQuickAddForm === 'bill' ? (
        <SheetFormContainer>
          <Controller
            control={billForm.control}
            name="title"
            render={({ field, fieldState }) => (
              <AppInput
                label="Bill Name"
                placeholder="e.g. Water Utility"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={billForm.control}
            name="payee"
            render={({ field, fieldState }) => (
              <AppInput
                label="Payee"
                placeholder="e.g. Manila Water"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={billForm.control}
            name="amount"
            render={({ field, fieldState }) => (
              <MoneyInput
                label="Amount Due"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={billForm.control}
            name="dueDate"
            render={({ field, fieldState }) => (
              <DatePicker
                label="Due Date"
                value={field.value}
                onChange={(d) => field.onChange(d ?? todayIso)}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={billForm.control}
            name="walletId"
            render={({ field }) => (
              <WalletSelector
                label="Pay From Wallet"
                selectedId={field.value}
                onSelect={field.onChange}
              />
            )}
          />
          <AppButton title="Save Bill" onPress={() => handleSubmitBill()} fullWidth />
        </SheetFormContainer>
      ) : null}

      {activeQuickAddForm === 'plan' ? (
        <SheetFormContainer>
          <Controller
            control={planForm.control}
            name="title"
            render={({ field, fieldState }) => (
              <AppInput
                label="Plan / Goal Title"
                placeholder="e.g. New MacBook Pro"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={planForm.control}
            name="description"
            render={({ field }) => (
              <AppInput
                label="Description"
                placeholder="What does this plan achieve?"
                value={field.value}
                onChangeText={field.onChange}
              />
            )}
          />
          <Controller
            control={planForm.control}
            name="targetAmount"
            render={({ field, fieldState }) => (
              <MoneyInput
                label="Estimated Target Cost"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={planForm.control}
            name="targetDate"
            render={({ field }) => (
              <DatePicker
                label="Target Date (Optional)"
                value={field.value}
                allowClear
                placeholder="Flexible target date"
                onChange={field.onChange}
              />
            )}
          />
          <AppButton title="Create Plan" onPress={() => handleSubmitPlan()} fullWidth />
        </SheetFormContainer>
      ) : null}
    </AppSheetHost>
  );
}

const styles = StyleSheet.create({
  menuIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
