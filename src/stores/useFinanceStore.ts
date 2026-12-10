import { format } from 'date-fns';
import { create } from 'zustand';
import {
  INITIAL_BILLS,
  INITIAL_CATEGORIES,
  INITIAL_EXPECTED_INCOME,
  INITIAL_PLANS,
  INITIAL_SUBCATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_WALLETS,
} from '../data/mockFinanceData';
import {
  deleteWalletRecord,
  loadPersistedWallets,
  saveWalletAdjustmentRecord,
  saveWalletRecord,
} from '../services/walletRepository';
import {
  BillPayable,
  Category,
  ExpectedIncome,
  FinancialPlan,
  Subcategory,
  Transaction,
  Wallet,
  WalletAdjustment,
  WalletType,
} from '../types/finance';

interface StoreActionResult {
  ok: boolean;
  error?: string;
}

export interface CreateWalletInput {
  name: string;
  type: WalletType;
  openingBalance: number;
  currency?: string;
  accentColor?: string;
  icon?: string;
  institution?: string;
  description?: string;
}

interface FinanceState {
  wallets: Wallet[];
  walletAdjustments: WalletAdjustment[];
  walletsHydrated: boolean;
  categories: Category[];
  subcategories: Subcategory[];
  transactions: Transaction[];
  expectedIncome: ExpectedIncome[];
  bills: BillPayable[];
  plans: FinancialPlan[];

  hydrateWallets: () => Promise<void>;
  createWallet: (input: CreateWalletInput) => StoreActionResult;
  updateWallet: (
    id: string,
    patch: Partial<
      Pick<Wallet, 'name' | 'type' | 'institution' | 'description' | 'accentColor' | 'icon' | 'reservedBalance'>
    >
  ) => StoreActionResult;
  toggleArchiveWallet: (id: string) => void;
  deleteWallet: (id: string) => StoreActionResult;
  adjustWalletBalance: (id: string, newBalance: number, reason: string) => StoreActionResult;

  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  addTransactionsBulk: (txs: Omit<Transaction, 'id'>[]) => void;
  addExpectedIncome: (item: Omit<ExpectedIncome, 'id'>) => void;
  updateExpectedIncome: (id: string, patch: Partial<ExpectedIncome>) => void;
  addBill: (bill: Omit<BillPayable, 'id'>) => void;
  updateBill: (id: string, patch: Partial<BillPayable>) => void;
  addPlan: (plan: Omit<FinancialPlan, 'id'>) => void;
  togglePlanTask: (planId: string, taskId: string) => void;
  selectPlanAlternative: (planId: string, altId: 'A' | 'B') => void;

  addCategory: (cat: Omit<Category, 'id'>) => StoreActionResult;
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => StoreActionResult;
  deleteCategory: (id: string) => StoreActionResult;
  addSubcategory: (parentId: string, name: string) => StoreActionResult;
  updateSubcategory: (id: string, name: string) => StoreActionResult;
  deleteSubcategory: (id: string) => StoreActionResult;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  wallets: INITIAL_WALLETS,
  walletAdjustments: [],
  walletsHydrated: false,
  categories: INITIAL_CATEGORIES,
  subcategories: INITIAL_SUBCATEGORIES,
  transactions: INITIAL_TRANSACTIONS,
  expectedIncome: INITIAL_EXPECTED_INCOME,
  bills: INITIAL_BILLS,
  plans: INITIAL_PLANS,

  hydrateWallets: async () => {
    if (get().walletsHydrated) return;
    const { wallets, adjustments } = await loadPersistedWallets();
    set({
      wallets,
      walletAdjustments: adjustments,
      walletsHydrated: true,
    });
  },

  createWallet: (input) => {
    const trimmed = input.name.trim();
    if (!trimmed) return { ok: false, error: 'Wallet name is required.' };
    if (Number.isNaN(input.openingBalance) || input.openingBalance < 0) {
      return { ok: false, error: 'Opening balance must be 0 or greater.' };
    }
    const duplicate = get().wallets.some(
      (w) => w.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'A wallet with this name already exists.' };
    }

    const newWallet: Wallet = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      type: input.type,
      balance: input.openingBalance,
      openingBalance: input.openingBalance,
      reservedBalance: 0,
      currency: input.currency ?? 'PHP',
      accentColor: input.accentColor ?? '#9FA1FF',
      icon: input.icon ?? 'wallet',
      institution: input.institution?.trim() || undefined,
      description: input.description?.trim() || undefined,
      archived: false,
    };

    set((state) => ({ wallets: [...state.wallets, newWallet] }));
    saveWalletRecord(newWallet).catch(() => {});
    return { ok: true };
  },

  updateWallet: (id, patch) => {
    const existing = get().wallets.find((w) => w.id === id);
    if (!existing) return { ok: false, error: 'Wallet not found.' };

    const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
    if (!nextName) return { ok: false, error: 'Wallet name cannot be empty.' };

    const updated: Wallet = {
      ...existing,
      ...patch,
      name: nextName,
      institution:
        patch.institution !== undefined
          ? patch.institution.trim() || undefined
          : existing.institution,
      description:
        patch.description !== undefined
          ? patch.description.trim() || undefined
          : existing.description,
    };

    set((state) => ({
      wallets: state.wallets.map((w) => (w.id === id ? updated : w)),
      // Keep display name synced on historical references without altering financial values
      transactions: state.transactions.map((t) => ({
        ...t,
        walletName: t.walletId === id ? nextName : t.walletName,
        toWalletName: t.toWalletId === id ? nextName : t.toWalletName,
      })),
      bills: state.bills.map((b) =>
        b.walletId === id ? { ...b, walletName: nextName } : b
      ),
      expectedIncome: state.expectedIncome.map((i) =>
        i.walletId === id ? { ...i, walletName: nextName } : i
      ),
    }));
    saveWalletRecord(updated).catch(() => {});
    return { ok: true };
  },

  toggleArchiveWallet: (id) => {
    const existing = get().wallets.find((w) => w.id === id);
    if (!existing) return;
    const updated: Wallet = { ...existing, archived: !existing.archived };
    set((state) => ({
      wallets: state.wallets.map((w) => (w.id === id ? updated : w)),
    }));
    saveWalletRecord(updated).catch(() => {});
  },

  deleteWallet: (id) => {
    const state = get();
    const hasTx = state.transactions.some(
      (t) => t.walletId === id || t.toWalletId === id
    );
    const hasBills = state.bills.some((b) => b.walletId === id);
    const hasIncoming = state.expectedIncome.some((i) => i.walletId === id);

    if (hasTx || hasBills || hasIncoming) {
      return {
        ok: false,
        error: 'Wallet has linked financial history. Archive it instead to preserve records.',
      };
    }

    set((s) => ({
      wallets: s.wallets.filter((w) => w.id !== id),
    }));
    deleteWalletRecord(id).catch(() => {});
    return { ok: true };
  },

  adjustWalletBalance: (id, newBalance, reason) => {
    const existing = get().wallets.find((w) => w.id === id);
    if (!existing) return { ok: false, error: 'Wallet not found.' };
    if (Number.isNaN(newBalance) || newBalance < 0) {
      return { ok: false, error: 'Balance cannot be negative.' };
    }

    const trimmedReason = reason.trim() || 'Manual balance reconciliation';
    const adjustment: WalletAdjustment = {
      id: `adj-${Date.now()}`,
      walletId: id,
      previousBalance: existing.balance,
      newBalance,
      reason: trimmedReason,
      date: format(new Date(), 'yyyy-MM-dd'),
    };
    const updated: Wallet = { ...existing, balance: newBalance };

    set((state) => ({
      wallets: state.wallets.map((w) => (w.id === id ? updated : w)),
      walletAdjustments: [adjustment, ...state.walletAdjustments],
    }));
    saveWalletRecord(updated).catch(() => {});
    saveWalletAdjustmentRecord(adjustment).catch(() => {});
    return { ok: true };
  },

  addTransaction: (tx) =>
    set((state) => {
      const id = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const updatedWallets = state.wallets.map((w) => {
        if (tx.type === 'expense' && w.id === tx.walletId) {
          const next = { ...w, balance: Math.max(0, w.balance - tx.amount) };
          saveWalletRecord(next).catch(() => {});
          return next;
        }
        if (tx.type === 'income' && w.id === tx.walletId) {
          const next = { ...w, balance: w.balance + tx.amount };
          saveWalletRecord(next).catch(() => {});
          return next;
        }
        if (tx.type === 'transfer') {
          if (w.id === tx.walletId) {
            const next = { ...w, balance: Math.max(0, w.balance - tx.amount) };
            saveWalletRecord(next).catch(() => {});
            return next;
          }
          if (w.id === tx.toWalletId) {
            const next = { ...w, balance: w.balance + tx.amount };
            saveWalletRecord(next).catch(() => {});
            return next;
          }
        }
        return w;
      });
      return {
        transactions: [{ ...tx, id }, ...state.transactions],
        wallets: updatedWallets,
      };
    }),

  addTransactionsBulk: (txs) =>
    set((state) => {
      const newOnes = txs.map((tx, idx) => ({
        ...tx,
        id: `tx-bulk-${Date.now()}-${idx}`,
      }));
      return {
        transactions: [...newOnes, ...state.transactions],
      };
    }),

  addExpectedIncome: (item) =>
    set((state) => ({
      expectedIncome: [{ ...item, id: `inc-${Date.now()}` }, ...state.expectedIncome],
    })),

  updateExpectedIncome: (id, patch) =>
    set((state) => ({
      expectedIncome: state.expectedIncome.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })),

  addBill: (bill) =>
    set((state) => ({
      bills: [{ ...bill, id: `bill-${Date.now()}` }, ...state.bills],
    })),

  updateBill: (id, patch) =>
    set((state) => ({
      bills: state.bills.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    })),

  addPlan: (plan) =>
    set((state) => ({
      plans: [{ ...plan, id: `plan-${Date.now()}` }, ...state.plans],
    })),

  togglePlanTask: (planId, taskId) =>
    set((state) => ({
      plans: state.plans.map((p) =>
        p.id === planId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }
          : p
      ),
    })),

  selectPlanAlternative: (planId, altId) =>
    set((state) => ({
      plans: state.plans.map((p) =>
        p.id === planId ? { ...p, selectedAlternative: altId } : p
      ),
    })),

  addCategory: (cat) => {
    const trimmed = cat.name.trim();
    if (!trimmed) return { ok: false, error: 'Category name is required.' };
    const exists = get().categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase() && c.type === cat.type
    );
    if (exists) return { ok: false, error: 'Category already exists.' };

    set((state) => ({
      categories: [...state.categories, { ...cat, name: trimmed, id: `cat-${Date.now()}` }],
    }));
    return { ok: true };
  },

  updateCategory: (id, patch) => {
    const trimmed = patch.name?.trim();
    if (patch.name !== undefined && !trimmed) {
      return { ok: false, error: 'Category name cannot be empty.' };
    }
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id ? { ...c, ...patch, name: trimmed ?? c.name } : c
      ),
      transactions: trimmed
        ? state.transactions.map((t) =>
            t.categoryId === id ? { ...t, categoryName: trimmed } : t
          )
        : state.transactions,
    }));
    return { ok: true };
  },

  deleteCategory: (id) => {
    const inUse = get().transactions.some((t) => t.categoryId === id);
    if (inUse) {
      return {
        ok: false,
        error: 'Cannot delete a category that is currently used by transactions.',
      };
    }
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
      subcategories: state.subcategories.filter((s) => s.parentId !== id),
    }));
    return { ok: true };
  },

  addSubcategory: (parentId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return { ok: false, error: 'Subcategory name is required.' };
    const duplicate = get().subcategories.some(
      (s) => s.parentId === parentId && s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return {
        ok: false,
        error: 'This subcategory already exists under the selected category.',
      };
    }
    set((state) => ({
      subcategories: [
        ...state.subcategories,
        { id: `sub-${Date.now()}`, parentId, name: trimmed },
      ],
    }));
    return { ok: true };
  },

  updateSubcategory: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return { ok: false, error: 'Subcategory name cannot be empty.' };
    const target = get().subcategories.find((s) => s.id === id);
    if (!target) return { ok: false, error: 'Subcategory not found.' };
    const duplicate = get().subcategories.some(
      (s) =>
        s.id !== id &&
        s.parentId === target.parentId &&
        s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'Duplicate subcategory under this category.' };
    }
    set((state) => ({
      subcategories: state.subcategories.map((s) =>
        s.id === id ? { ...s, name: trimmed } : s
      ),
      transactions: state.transactions.map((t) =>
        t.subcategoryId === id ? { ...t, subcategoryName: trimmed } : t
      ),
    }));
    return { ok: true };
  },

  deleteSubcategory: (id) => {
    const inUse = get().transactions.some((t) => t.subcategoryId === id);
    if (inUse) {
      return {
        ok: false,
        error: 'Cannot delete a subcategory used by existing transactions.',
      };
    }
    set((state) => ({
      subcategories: state.subcategories.filter((s) => s.id !== id),
    }));
    return { ok: true };
  },
}));
