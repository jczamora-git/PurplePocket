import { useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronRight,
  Database,
  FolderTree,
  Layers,
  Lock,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { PinLockScreen } from '../../components/finance';
import { AppScreen, ScreenHeader, SectionHeader } from '../../components/layout';
import {
  AppButton,
  AppCard,
  AppInput,
  AppSelect,
  AppSheet,
  AppText,
  IconButton,
  SegmentedControl,
  StatusBadge,
  Switch,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { ThemeMode, useTheme } from '../../theme';
import {
  CurrencyCode,
  DateFormatPreference,
  JournalViewMode,
  TransactionType,
} from '../../types/finance';

export function SettingsScreen() {
  const router = useRouter();
  const { colors, radii, spacing } = useTheme();

  const {
    themeMode,
    currency,
    dateFormat,
    defaultJournalView,
    hideBalances,
    setThemeMode,
    setCurrency,
    setDateFormat,
    setDefaultJournalView,
    setHideBalances,
  } = usePreferencesStore();

  const categories = useFinanceStore((s) => s.categories);
  const subcategories = useFinanceStore((s) => s.subcategories);
  const transactions = useFinanceStore((s) => s.transactions);
  const addCategory = useFinanceStore((s) => s.addCategory);
  const deleteCategory = useFinanceStore((s) => s.deleteCategory);
  const addSubcategory = useFinanceStore((s) => s.addSubcategory);
  const deleteSubcategory = useFinanceStore((s) => s.deleteSubcategory);

  const [expandedCatIds, setExpandedCatIds] = useState<Record<string, boolean>>({});
  const [catError, setCatError] = useState<string | null>(null);
  const [addCatOpen, setAddCatOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');

  const [subSheetParentId, setSubSheetParentId] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const [pinPreviewOpen, setPinPreviewOpen] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedCatIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCategory = () => {
    const res = addCategory({
      name: newCatName,
      type: newCatType,
      icon: 'folder',
      color: colors.primary,
    });
    if (!res.ok) {
      setCatError(res.error ?? 'Unable to add category');
      return;
    }
    setCatError(null);
    setNewCatName('');
    setAddCatOpen(false);
  };

  const handleAddSubcategory = () => {
    if (!subSheetParentId) return;
    const res = addSubcategory(subSheetParentId, newSubName);
    if (!res.ok) {
      setCatError(res.error ?? 'Unable to add subcategory');
      return;
    }
    setCatError(null);
    setNewSubName('');
    setSubSheetParentId(null);
  };

  return (
    <AppScreen scrollable>
      <ScreenHeader
        title="Settings"
        subtitle="Preferences, hierarchy & security"
        onBack={() => router.back()}
      />

      <View style={{ gap: spacing.sectionGap }}>
        <View>
          <SectionHeader title="Appearance" />
          <AppCard variant="elevated" padding="md" style={{ gap: spacing.md }}>
            <AppText variant="bodyMedium">Theme Mode</AppText>
            <SegmentedControl<ThemeMode>
              value={themeMode}
              onChange={setThemeMode}
              options={[
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
                { label: 'System', value: 'system' },
              ]}
            />
          </AppCard>
        </View>

        <View>
          <SectionHeader title="Preferences" />
          <AppCard variant="elevated" padding="md" style={{ gap: spacing.md }}>
            <AppSelect<CurrencyCode>
              label="Display Currency"
              value={currency}
              onChange={setCurrency}
              options={[
                { label: 'Philippine Peso (₱)', value: 'PHP' },
                { label: 'US Dollar ($)', value: 'USD' },
                { label: 'Euro (€)', value: 'EUR' },
                { label: 'Japanese Yen (¥)', value: 'JPY' },
                { label: 'Singapore Dollar (S$)', value: 'SGD' },
              ]}
            />

            <AppSelect<DateFormatPreference>
              label="Date Format"
              value={dateFormat}
              onChange={setDateFormat}
              options={[
                { label: 'Dec 11, 2026 (MMM d, yyyy)', value: 'MMM d, yyyy' },
                { label: '12/11/2026 (MM/dd/yyyy)', value: 'MM/dd/yyyy' },
                { label: '2026-12-11 (yyyy-MM-dd)', value: 'yyyy-MM-dd' },
              ]}
            />

            <View style={{ gap: spacing.xs }}>
              <AppText variant="captionMedium" tone="muted">
                Default Journal View
              </AppText>
              <SegmentedControl<JournalViewMode>
                size="sm"
                value={defaultJournalView}
                onChange={setDefaultJournalView}
                options={[
                  { label: 'Feed', value: 'feed' },
                  { label: 'Compact', value: 'compact' },
                  { label: 'Sheet', value: 'sheet' },
                ]}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1, marginRight: spacing.md }}>
                <AppText variant="bodyMedium">Hide Balances by Default</AppText>
                <AppText variant="caption" tone="muted">
                  Mask currency amounts across Home and cards
                </AppText>
              </View>
              <Switch
                value={hideBalances}
                onValueChange={setHideBalances}
                accessibilityLabel="Hide balances by default"
              />
            </View>
          </AppCard>
        </View>

        <View>
          <SectionHeader
            title="Categories"
            subtitle="Category → Subcategory hierarchy"
            actionLabel="+ Category"
            onActionPress={() => {
              setCatError(null);
              setAddCatOpen(true);
            }}
          />

          {catError ? (
            <AppCard variant="outlined" padding="sm" style={{ marginBottom: spacing.sm }}>
              <AppText variant="caption" tone="expense">
                {catError}
              </AppText>
            </AppCard>
          ) : null}

          <AppCard variant="elevated" padding="none">
            {categories.map((cat, idx) => {
              const children = subcategories.filter((s) => s.parentId === cat.id);
              const txCount = transactions.filter((t) => t.categoryId === cat.id).length;
              const expanded = Boolean(expandedCatIds[cat.id]);

              return (
                <View
                  key={cat.id}
                  style={{
                    borderBottomWidth: idx < categories.length - 1 ? StyleSheet.hairlineWidth : 0,
                    borderBottomColor: colors.divider,
                  }}
                >
                  <Pressable
                    onPress={() => toggleExpand(cat.id)}
                    style={[styles.catRow, { padding: spacing.md }]}
                  >
                    <View
                      style={[
                        styles.catIcon,
                        { backgroundColor: colors.primarySoft, borderRadius: radii.sm },
                      ]}
                    >
                      <FolderTree size={16} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: spacing.sm }}>
                      <AppText variant="bodySemiBold">{cat.name}</AppText>
                      <AppText variant="caption" tone="muted">
                        {children.length} subcategories · {txCount} transactions
                      </AppText>
                    </View>
                    <IconButton
                      accessibilityLabel={`Add subcategory to ${cat.name}`}
                      size="sm"
                      variant="ghost"
                      onPress={() => {
                        setCatError(null);
                        setSubSheetParentId(cat.id);
                      }}
                      icon={<Plus size={15} color={colors.primary} />}
                    />
                    <IconButton
                      accessibilityLabel={`Delete ${cat.name}`}
                      size="sm"
                      variant="ghost"
                      onPress={() => {
                        const res = deleteCategory(cat.id);
                        if (!res.ok) setCatError(res.error ?? null);
                        else setCatError(null);
                      }}
                      icon={<Trash2 size={15} color={colors.textMuted} />}
                    />
                    {expanded ? (
                      <ChevronDown size={16} color={colors.textMuted} />
                    ) : (
                      <ChevronRight size={16} color={colors.textMuted} />
                    )}
                  </Pressable>

                  {expanded ? (
                    <View
                      style={{
                        backgroundColor: colors.surfaceSubtle,
                        paddingHorizontal: spacing.lg,
                        paddingVertical: spacing.sm,
                        gap: spacing.xs,
                      }}
                    >
                      {children.length === 0 ? (
                        <AppText variant="caption" tone="subtle">
                          No subcategories yet. Tap + to add one.
                        </AppText>
                      ) : (
                        children.map((sub) => (
                          <View key={sub.id} style={styles.subRow}>
                            <AppText variant="body" style={{ flex: 1 }}>
                              {sub.name}
                            </AppText>
                            <IconButton
                              accessibilityLabel={`Delete ${sub.name}`}
                              size="sm"
                              variant="ghost"
                              onPress={() => {
                                const res = deleteSubcategory(sub.id);
                                if (!res.ok) setCatError(res.error ?? null);
                                else setCatError(null);
                              }}
                              icon={<Trash2 size={13} color={colors.textMuted} />}
                            />
                          </View>
                        ))
                      )}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </AppCard>
        </View>

        <View>
          <SectionHeader title="Security & Data" />
          <AppCard variant="elevated" padding="none">
            <Pressable
              accessibilityRole="button"
              onPress={() => setPinPreviewOpen(true)}
              style={[
                styles.listRow,
                {
                  padding: spacing.md,
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.divider,
                },
              ]}
            >
              <Lock size={18} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <AppText variant="bodyMedium">Passcode Lock (UI Prototype)</AppText>
                <AppText variant="caption" tone="muted">
                  Preview 4-digit PIN & biometric prompt layout
                </AppText>
              </View>
              <StatusBadge label="PROTOTYPE" tone="brand" />
            </Pressable>

            <View
              style={[
                styles.listRow,
                {
                  padding: spacing.md,
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.divider,
                },
              ]}
            >
              <Database size={18} color={colors.transfer} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <AppText variant="bodyMedium">Backup & Recovery</AppText>
                <AppText variant="caption" tone="muted">
                  SQLite local storage & export coming in Phase 2
                </AppText>
              </View>
              <StatusBadge label="PHASE 2" tone="neutral" />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/settings/showcase')}
              style={[styles.listRow, { padding: spacing.md }]}
            >
              <Layers size={18} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <AppText variant="bodyMedium">Component Showcase</AppText>
                <AppText variant="caption" tone="muted">
                  Dev preview of all shared UI & finance components
                </AppText>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          </AppCard>
        </View>

        <AppCard variant="subtle" padding="md">
          <View style={styles.rowCenter}>
            <Shield size={18} color={colors.primary} />
            <View style={{ marginLeft: spacing.sm }}>
              <AppText variant="bodySemiBold">PurplePocket v1.1.0</AppText>
              <AppText variant="caption" tone="muted">
                Lavender Neo-Fintech UI Foundation
              </AppText>
            </View>
          </View>
        </AppCard>
      </View>

      <AppSheet
        visible={addCatOpen}
        onClose={() => setAddCatOpen(false)}
        title="New Category"
      >
        <View style={{ gap: spacing.md }}>
          <SegmentedControl<TransactionType>
            value={newCatType}
            onChange={setNewCatType}
            options={[
              { label: 'Expense', value: 'expense' },
              { label: 'Income', value: 'income' },
            ]}
          />
          <AppInput
            label="Category Name"
            placeholder="e.g. Health & Medical"
            value={newCatName}
            onChangeText={setNewCatName}
            error={catError ?? undefined}
          />
          <AppButton title="Create Category" onPress={handleAddCategory} fullWidth />
        </View>
      </AppSheet>

      <AppSheet
        visible={subSheetParentId !== null}
        onClose={() => setSubSheetParentId(null)}
        title="New Subcategory"
        subtitle={categories.find((c) => c.id === subSheetParentId)?.name}
      >
        <View style={{ gap: spacing.md }}>
          <AppInput
            label="Subcategory Name"
            placeholder="e.g. Specialty Coffee"
            value={newSubName}
            onChangeText={setNewSubName}
            error={catError ?? undefined}
          />
          <AppButton title="Add Subcategory" onPress={handleAddSubcategory} fullWidth />
        </View>
      </AppSheet>

      <Modal
        visible={pinPreviewOpen}
        animationType="slide"
        onRequestClose={() => setPinPreviewOpen(false)}
      >
        <PinLockScreen
          pinLength={4}
          onSuccess={() => setPinPreviewOpen(false)}
          onCancel={() => setPinPreviewOpen(false)}
        />
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
