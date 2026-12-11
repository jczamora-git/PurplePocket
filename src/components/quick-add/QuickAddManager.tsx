import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Repeat,
  Target,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { QuickAddActionType, useUIStore } from '../../stores/useUIStore';
import { useTheme } from '../../theme';
import { TransactionPhoto } from '../../types/finance';
import {
  MAX_EXPENSE_PHOTOS,
  mergePhotosWithLimit,
  movePhoto,
  removePhotoAtIndex,
  replacePhotoAtIndex,
} from '../../utils/photoAttachments';
import { deletePersistedPhoto, persistExpensePhoto } from '../../utils/photoStorage';
import { CategorySelector, WalletSelector } from '../finance';
import {
  AppSheetHost,
  SheetFormContainer,
  SheetOptionRow,
} from '../sheet';
import { AppButton, AppInput, AppText, DatePicker, MoneyInput } from '../ui';

const photoSchema = z.object({
  id: z.string(),
  uri: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  createdAt: z.string().optional(),
});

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
  photos: z.array(photoSchema).max(MAX_EXPENSE_PHOTOS).optional(),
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
  const { colors, radii, spacing } = useTheme();
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState<number | null>(null);
  const transactions = useFinanceStore((s) => s.transactions);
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
      photos: [],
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
        photos: [],
      });
      setPhotoError(null);
      setSelectedPhotoIdx(null);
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
      photos:
        type === 'expense' && values.photos && values.photos.length > 0
          ? values.photos
          : undefined,
      photoUri:
        type === 'expense' && values.photos?.[0]?.uri ? values.photos[0].uri : undefined,
      photoWidth:
        type === 'expense' && values.photos?.[0]?.width
          ? values.photos[0].width
          : undefined,
      photoHeight:
        type === 'expense' && values.photos?.[0]?.height
          ? values.photos[0].height
          : undefined,
      photoCreatedAt:
        type === 'expense' && values.photos?.[0]?.createdAt
          ? values.photos[0].createdAt
          : undefined,
    });
    closeQuickAddForm();
  });

  const deleteIfUnreferenced = (uri: string) => {
    const isUsed = transactions.some(
      (t) => t.photoUri === uri || t.photos?.some((p) => p.uri === uri)
    );
    if (!isUsed) {
      deletePersistedPhoto(uri);
    }
  };

  const handleAddPhotos = async (source: 'gallery' | 'camera') => {
    const current = txForm.getValues('photos') ?? [];
    const remaining = MAX_EXPENSE_PHOTOS - current.length;
    if (remaining <= 0) {
      setPhotoError(`Maximum of ${MAX_EXPENSE_PHOTOS} photos per expense reached.`);
      return;
    }

    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const perm =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!perm.granted) {
        setPhotoError(
          source === 'camera'
            ? 'Camera permission is required to take a photo.'
            : 'Photo library permission is required to select images.'
        );
        return;
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              quality: 0.8,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsMultipleSelection: true,
              selectionLimit: remaining,
              quality: 0.8,
            });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const nowIso = new Date().toISOString();
      const persisted: TransactionPhoto[] = [];
      for (const asset of result.assets) {
        if (!asset?.uri) continue;
        const durableUri = await persistExpensePhoto(asset.uri);
        persisted.push({
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          uri: durableUri,
          width: asset.width,
          height: asset.height,
          createdAt: nowIso,
        });
      }

      const merged = mergePhotosWithLimit(current, persisted, MAX_EXPENSE_PHOTOS);
      txForm.setValue('photos', merged.photos);
      if (merged.truncatedCount > 0) {
        setPhotoError(
          `Limit is ${MAX_EXPENSE_PHOTOS} photos. ${merged.truncatedCount} extra photo(s) were skipped.`
        );
      }
    } catch {
      setPhotoError('Unable to attach photo right now. Please try again.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleReplacePhotoAt = async (index: number) => {
    const current = txForm.getValues('photos') ?? [];
    const target = current[index];
    if (!target) return;

    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setPhotoError('Photo library permission is required to replace a photo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      if (!asset?.uri) return;

      const durableUri = await persistExpensePhoto(asset.uri);
      const next = replacePhotoAtIndex(current, index, {
        id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        uri: durableUri,
        width: asset.width,
        height: asset.height,
        createdAt: new Date().toISOString(),
      });
      if (next !== current) {
        deleteIfUnreferenced(target.uri);
        txForm.setValue('photos', next);
      }
    } catch {
      setPhotoError('Unable to replace photo right now.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhotoAt = (index: number) => {
    const current = txForm.getValues('photos') ?? [];
    const target = current[index];
    if (target) {
      deleteIfUnreferenced(target.uri);
    }
    const next = removePhotoAtIndex(current, index);
    txForm.setValue('photos', next);
    setSelectedPhotoIdx((prev) => {
      if (prev === null) return null;
      if (prev === index) return null;
      return prev > index ? prev - 1 : prev;
    });
    setPhotoError(null);
  };

  const handleMovePhoto = (fromIndex: number, toIndex: number) => {
    const current = txForm.getValues('photos') ?? [];
    const next = movePhoto(current, fromIndex, toIndex);
    txForm.setValue('photos', next);
    setSelectedPhotoIdx(toIndex);
  };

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
          {activeQuickAddForm === 'expense' ? (() => {
            const attachedPhotos = txForm.watch('photos') ?? [];
            const canAddMore = attachedPhotos.length < MAX_EXPENSE_PHOTOS;
            return (
              <View style={{ gap: spacing.xs }}>
                <View style={styles.photoHeaderRow}>
                  <AppText variant="captionMedium" tone="muted">
                    Photos ({attachedPhotos.length}/{MAX_EXPENSE_PHOTOS})
                  </AppText>
                  <Pressable
                    onPress={() => handleAddPhotos('camera')}
                    disabled={photoBusy || !canAddMore}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel="Take photo with camera"
                    style={[
                      styles.cameraLink,
                      { opacity: photoBusy || !canAddMore ? 0.45 : 1 },
                    ]}
                  >
                    <Camera size={14} color={colors.primary} />
                    <AppText variant="captionMedium" tone="brand" style={{ marginLeft: 4 }}>
                      Camera
                    </AppText>
                  </Pressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.thumbStrip}
                >
                  {attachedPhotos.map((p, idx) => {
                    const isSelected = selectedPhotoIdx === idx;
                    return (
                      <View key={p.id} style={styles.thumbWrap}>
                        <Pressable
                          onPress={() =>
                            setSelectedPhotoIdx(isSelected ? null : idx)
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`Photo ${idx + 1} options`}
                          style={[
                            styles.thumbBox,
                            {
                              borderRadius: radii.md,
                              borderColor: isSelected
                                ? colors.primary
                                : colors.borderSubtle,
                              borderWidth: isSelected ? 2 : 1,
                              backgroundColor: colors.surfaceSubtle,
                            },
                          ]}
                        >
                          <Image
                            source={{ uri: p.uri }}
                            style={styles.thumbImage}
                            resizeMode="cover"
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => handleRemovePhotoAt(idx)}
                          hitSlop={4}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove photo ${idx + 1}`}
                          style={[
                            styles.removeBadge,
                            { backgroundColor: colors.textPrimary },
                          ]}
                        >
                          <X size={11} color={colors.surface} />
                        </Pressable>
                      </View>
                    );
                  })}

                  {canAddMore ? (
                    <Pressable
                      onPress={() => handleAddPhotos('gallery')}
                      disabled={photoBusy}
                      accessibilityRole="button"
                      accessibilityLabel="Add photos from gallery"
                      style={[
                        styles.addTile,
                        {
                          borderRadius: radii.md,
                          borderColor: colors.border,
                          backgroundColor: colors.surfaceSubtle,
                          opacity: photoBusy ? 0.6 : 1,
                        },
                      ]}
                    >
                      {attachedPhotos.length === 0 ? (
                        <ImageIcon size={18} color={colors.primary} />
                      ) : (
                        <Plus size={18} color={colors.primary} />
                      )}
                      <AppText variant="label" tone="brand" style={{ marginTop: 4, fontSize: 10 }}>
                        {photoBusy ? 'Loading' : 'Add Photo'}
                      </AppText>
                    </Pressable>
                  ) : null}
                </ScrollView>

                {selectedPhotoIdx !== null && attachedPhotos[selectedPhotoIdx] ? (
                  <View
                    style={[
                      styles.photoActionsBar,
                      {
                        backgroundColor: colors.surfaceSubtle,
                        borderRadius: radii.md,
                        padding: spacing.xs + 2,
                      },
                    ]}
                  >
                    <AppButton
                      title="Replace"
                      size="sm"
                      variant="secondary"
                      disabled={photoBusy}
                      leftIcon={<RefreshCw size={13} color={colors.textPrimary} />}
                      onPress={() => handleReplacePhotoAt(selectedPhotoIdx)}
                    />
                    {selectedPhotoIdx > 0 ? (
                      <AppButton
                        title="Left"
                        size="sm"
                        variant="ghost"
                        leftIcon={<ChevronLeft size={14} color={colors.textPrimary} />}
                        onPress={() =>
                          handleMovePhoto(selectedPhotoIdx, selectedPhotoIdx - 1)
                        }
                      />
                    ) : null}
                    {selectedPhotoIdx < attachedPhotos.length - 1 ? (
                      <AppButton
                        title="Right"
                        size="sm"
                        variant="ghost"
                        rightIcon={<ChevronRight size={14} color={colors.textPrimary} />}
                        onPress={() =>
                          handleMovePhoto(selectedPhotoIdx, selectedPhotoIdx + 1)
                        }
                      />
                    ) : null}
                    <AppButton
                      title="Remove"
                      size="sm"
                      variant="danger"
                      leftIcon={<Trash2 size={13} color={colors.danger} />}
                      onPress={() => handleRemovePhotoAt(selectedPhotoIdx)}
                    />
                  </View>
                ) : null}

                {photoError ? (
                  <AppText variant="caption" tone="expense">
                    {photoError}
                  </AppText>
                ) : null}
              </View>
            );
          })() : null}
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
  photoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cameraLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  thumbWrap: {
    position: 'relative',
  },
  thumbBox: {
    width: 78,
    height: 78,
    overflow: 'hidden',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  removeBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    width: 78,
    height: 78,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoActionsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
});
