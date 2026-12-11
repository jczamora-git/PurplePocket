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
  saveReserveState,
  saveTransactionRecord,
  saveTransactionsBulkRecords,
  saveWalletAdjustmentRecord,
  saveWalletRecord,
} from '../services/walletRepository';
import {
  BillPayable,
  Category,
  ExpectedIncome,
  FinancialPlan,
  ReserveAllocation,
  ReserveHistoryEntry,
  ReservePurposeType,
  Subcategory,
  Transaction,
  Wallet,
  WalletAdjustment,
  WalletType,
} from '../types/finance';
import { addMoney, roundMoney, subMoney, toCents } from '../utils/money';
import { computeWalletReservedTotal } from '../utils/reserveMigration';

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

export interface CreateReserveInput {
  walletId: string;
  name: string;
  purposeType: ReservePurposeType;
  amount: number;
  icon?: string;
  accentColor?: string;
  linkedBillId?: string;
  linkedGoalId?: string;
  targetDate?: string;
  notes?: string;
}

interface FinanceState {
  wallets: Wallet[];
  walletAdjustments: WalletAdjustment[];
  reserves: ReserveAllocation[];
  reserveHistory: ReserveHistoryEntry[];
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

  createReserve: (input: CreateReserveInput) => StoreActionResult;
  updateReserveDetails: (
    id: string,
    patch: Partial<
      Pick<
        ReserveAllocation,
        'name' | 'purposeType' | 'targetDate' | 'linkedBillId' | 'linkedGoalId' | 'notes' | 'icon' | 'accentColor'
      >
    >
  ) => StoreActionResult;
  adjustReserveAmount: (id: string, newAmount: number, note?: string) => StoreActionResult;
  releaseReserve: (id: string, releaseAmount?: number, note?: string) => StoreActionResult;
  reallocateReserve: (
    fromId: string,
    input: {
      targetAllocationId?: string;
      newPurposeName?: string;
      newPurposeType?: ReservePurposeType;
      amount: number;
      note?: string;
    }
  ) => StoreActionResult;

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
  reserves: [],
  reserveHistory: [],
  walletsHydrated: false,
  categories: INITIAL_CATEGORIES,
  subcategories: INITIAL_SUBCATEGORIES,
  transactions: INITIAL_TRANSACTIONS,
  expectedIncome: INITIAL_EXPECTED_INCOME,
  bills: INITIAL_BILLS,
  plans: INITIAL_PLANS,

  hydrateWallets: async () => {
    if (get().walletsHydrated) return;
    const { wallets, adjustments, reserves, reserveHistory, transactions } =
      await loadPersistedWallets();
    set({
      wallets,
      walletAdjustments: adjustments,
      reserves,
      reserveHistory,
      transactions,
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
    const hasReserves = state.reserves.some(
      (r) => r.walletId === id && r.status === 'active'
    );

    if (hasTx || hasBills || hasIncoming || hasReserves) {
      return {
        ok: false,
        error: 'Wallet has linked financial history or active reserves. Archive it instead to preserve records.',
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
      const createdTx: Transaction = { ...tx, id };
      saveTransactionRecord(createdTx).catch(() => {});
      return {
        transactions: [createdTx, ...state.transactions],
        wallets: updatedWallets,
      };
    }),

  addTransactionsBulk: (txs) =>
    set((state) => {
      const newOnes = txs.map((tx, idx) => ({
        ...tx,
        id: `tx-bulk-${Date.now()}-${idx}`,
      }));
      saveTransactionsBulkRecords(newOnes).catch(() => {});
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

  createReserve: (input) => {
    const state = get();
    const wallet = state.wallets.find((w) => w.id === input.walletId);
    if (!wallet) return { ok: false, error: 'Source wallet not found.' };
    if (wallet.archived) {
      return { ok: false, error: 'Cannot allocate reserves on an archived wallet.' };
    }
    const name = input.name.trim();
    if (!name) return { ok: false, error: 'Purpose name is required.' };

    const amount = roundMoney(input.amount);
    if (!Number.isFinite(amount) || toCents(amount) <= 0) {
      return { ok: false, error: 'Reserve amount must be greater than 0.' };
    }

    const available = subMoney(wallet.balance, wallet.reservedBalance);
    if (toCents(amount) > toCents(available)) {
      return {
        ok: false,
        error: 'Cannot reserve more than the wallet’s available balance.',
      };
    }

    const nowIso = new Date().toISOString();
    const id = `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const allocation: ReserveAllocation = {
      id,
      walletId: wallet.id,
      name,
      purposeType: input.purposeType,
      amount,
      icon: input.icon ?? 'piggy-bank',
      accentColor: input.accentColor ?? wallet.accentColor ?? '#9FA1FF',
      linkedBillId: input.linkedBillId,
      linkedGoalId: input.linkedGoalId,
      targetDate: input.targetDate,
      notes: input.notes?.trim() || undefined,
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const nextReserves = [allocation, ...state.reserves];
    const nextReservedTotal = computeWalletReservedTotal(wallet.id, nextReserves);
    const updatedWallet: Wallet = {
      ...wallet,
      reservedBalance: nextReservedTotal,
    };
    const historyEntry: ReserveHistoryEntry = {
      id: `rhist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      allocationId: id,
      walletId: wallet.id,
      action: 'created',
      amountDelta: amount,
      resultingAmount: amount,
      note: `Reserved for ${name}`,
      createdAt: nowIso,
    };

    set((s) => ({
      wallets: s.wallets.map((w) => (w.id === wallet.id ? updatedWallet : w)),
      reserves: nextReserves,
      reserveHistory: [historyEntry, ...s.reserveHistory],
    }));

    saveReserveState([updatedWallet], [allocation], [historyEntry]).catch(() => {});
    return { ok: true };
  },

  updateReserveDetails: (id, patch) => {
    const state = get();
    const existing = state.reserves.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'Reserve allocation not found.' };

    const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
    if (!nextName) return { ok: false, error: 'Purpose name cannot be empty.' };

    const nowIso = new Date().toISOString();
    const updated: ReserveAllocation = {
      ...existing,
      ...patch,
      name: nextName,
      notes: patch.notes !== undefined ? patch.notes.trim() || undefined : existing.notes,
      updatedAt: nowIso,
    };
    const historyEntry: ReserveHistoryEntry = {
      id: `rhist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      allocationId: id,
      walletId: existing.walletId,
      action: 'updated',
      amountDelta: 0,
      resultingAmount: existing.amount,
      note: `Updated ${nextName}`,
      createdAt: nowIso,
    };

    set((s) => ({
      reserves: s.reserves.map((r) => (r.id === id ? updated : r)),
      reserveHistory: [historyEntry, ...s.reserveHistory],
    }));
    saveReserveState([], [updated], [historyEntry]).catch(() => {});
    return { ok: true };
  },

  adjustReserveAmount: (id, newAmount, note) => {
    const state = get();
    const existing = state.reserves.find((r) => r.id === id);
    if (!existing || existing.status !== 'active') {
      return { ok: false, error: 'Active reserve allocation not found.' };
    }
    const wallet = state.wallets.find((w) => w.id === existing.walletId);
    if (!wallet) return { ok: false, error: 'Wallet not found.' };

    const rounded = roundMoney(newAmount);
    if (!Number.isFinite(rounded) || toCents(rounded) <= 0) {
      return { ok: false, error: 'Amount must be greater than 0. Use Release to clear.' };
    }

    const otherReserved = subMoney(wallet.reservedBalance, existing.amount);
    const maxAllowed = subMoney(wallet.balance, otherReserved);
    if (toCents(rounded) > toCents(maxAllowed)) {
      return {
        ok: false,
        error: 'Cannot exceed wallet available balance.',
      };
    }

    const delta = subMoney(rounded, existing.amount);
    if (toCents(delta) === 0) return { ok: true };

    const nowIso = new Date().toISOString();
    const updated: ReserveAllocation = {
      ...existing,
      amount: rounded,
      updatedAt: nowIso,
    };
    const nextReserves = state.reserves.map((r) => (r.id === id ? updated : r));
    const updatedWallet: Wallet = {
      ...wallet,
      reservedBalance: computeWalletReservedTotal(wallet.id, nextReserves),
    };
    const historyEntry: ReserveHistoryEntry = {
      id: `rhist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      allocationId: id,
      walletId: wallet.id,
      action: toCents(delta) > 0 ? 'increased' : 'decreased',
      amountDelta: delta,
      resultingAmount: rounded,
      note: note?.trim() || undefined,
      createdAt: nowIso,
    };

    set((s) => ({
      wallets: s.wallets.map((w) => (w.id === wallet.id ? updatedWallet : w)),
      reserves: nextReserves,
      reserveHistory: [historyEntry, ...s.reserveHistory],
    }));
    saveReserveState([updatedWallet], [updated], [historyEntry]).catch(() => {});
    return { ok: true };
  },

  releaseReserve: (id, releaseAmount, note) => {
    const state = get();
    const existing = state.reserves.find((r) => r.id === id);
    if (!existing || existing.status !== 'active') {
      return { ok: false, error: 'Active reserve allocation not found.' };
    }
    const wallet = state.wallets.find((w) => w.id === existing.walletId);
    if (!wallet) return { ok: false, error: 'Wallet not found.' };

    const rawRelease =
      releaseAmount === undefined ? existing.amount : roundMoney(releaseAmount);
    if (!Number.isFinite(rawRelease) || toCents(rawRelease) <= 0) {
      return { ok: false, error: 'Release amount must be greater than 0.' };
    }
    if (toCents(rawRelease) > toCents(existing.amount)) {
      return { ok: false, error: 'Cannot release more than the reserved amount.' };
    }

    const remaining = subMoney(existing.amount, rawRelease);
    const isFull = toCents(remaining) <= 0;
    const nowIso = new Date().toISOString();

    const updated: ReserveAllocation = {
      ...existing,
      amount: isFull ? 0 : remaining,
      status: isFull ? 'released' : 'active',
      updatedAt: nowIso,
    };
    const nextReserves = state.reserves.map((r) => (r.id === id ? updated : r));
    const updatedWallet: Wallet = {
      ...wallet,
      reservedBalance: computeWalletReservedTotal(wallet.id, nextReserves),
    };
    const historyEntry: ReserveHistoryEntry = {
      id: `rhist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      allocationId: id,
      walletId: wallet.id,
      action: isFull ? 'released_full' : 'released_partial',
      amountDelta: -rawRelease,
      resultingAmount: updated.amount,
      note: note?.trim() || (isFull ? 'Released all funds' : 'Partial release'),
      createdAt: nowIso,
    };

    set((s) => ({
      wallets: s.wallets.map((w) => (w.id === wallet.id ? updatedWallet : w)),
      reserves: nextReserves,
      reserveHistory: [historyEntry, ...s.reserveHistory],
    }));
    saveReserveState([updatedWallet], [updated], [historyEntry]).catch(() => {});
    return { ok: true };
  },

  reallocateReserve: (fromId, input) => {
    const state = get();
    const source = state.reserves.find((r) => r.id === fromId);
    if (!source || source.status !== 'active') {
      return { ok: false, error: 'Source reserve allocation not found.' };
    }
    const moveAmount = roundMoney(input.amount);
    if (!Number.isFinite(moveAmount) || toCents(moveAmount) <= 0) {
      return { ok: false, error: 'Reallocation amount must be greater than 0.' };
    }
    if (toCents(moveAmount) > toCents(source.amount)) {
      return { ok: false, error: 'Cannot reallocate more than the source reserve.' };
    }

    const nowIso = new Date().toISOString();
    const sourceRemaining = subMoney(source.amount, moveAmount);
    const sourceEmpty = toCents(sourceRemaining) <= 0;

    const updatedSource: ReserveAllocation = {
      ...source,
      amount: sourceEmpty ? 0 : sourceRemaining,
      status: sourceEmpty ? 'reallocated' : 'active',
      updatedAt: nowIso,
    };

    let targetAllocation: ReserveAllocation;
    let isNewTarget = false;

    if (input.targetAllocationId) {
      const existingTarget = state.reserves.find(
        (r) =>
          r.id === input.targetAllocationId &&
          r.status === 'active' &&
          r.walletId === source.walletId &&
          r.id !== source.id
      );
      if (!existingTarget) {
        return { ok: false, error: 'Target allocation in the same wallet not found.' };
      }
      targetAllocation = {
        ...existingTarget,
        amount: addMoney(existingTarget.amount, moveAmount),
        updatedAt: nowIso,
      };
    } else {
      const newName = input.newPurposeName?.trim();
      if (!newName) {
        return { ok: false, error: 'New purpose name is required.' };
      }
      isNewTarget = true;
      targetAllocation = {
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        walletId: source.walletId,
        name: newName,
        purposeType: input.newPurposeType ?? 'custom',
        amount: moveAmount,
        icon: source.icon,
        accentColor: source.accentColor,
        notes: input.note?.trim() || `Reallocated from ${source.name}`,
        status: 'active',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    }

    const nextReserves = isNewTarget
      ? [
          targetAllocation,
          ...state.reserves.map((r) => (r.id === source.id ? updatedSource : r)),
        ]
      : state.reserves.map((r) =>
          r.id === source.id
            ? updatedSource
            : r.id === targetAllocation.id
            ? targetAllocation
            : r
        );

    const histOut: ReserveHistoryEntry = {
      id: `rhist-${Date.now()}-a-${Math.random().toString(36).slice(2, 5)}`,
      allocationId: source.id,
      walletId: source.walletId,
      action: 'reallocated',
      amountDelta: -moveAmount,
      resultingAmount: updatedSource.amount,
      note: `Moved to ${targetAllocation.name}`,
      createdAt: nowIso,
    };
    const histIn: ReserveHistoryEntry = {
      id: `rhist-${Date.now()}-b-${Math.random().toString(36).slice(2, 5)}`,
      allocationId: targetAllocation.id,
      walletId: source.walletId,
      action: 'reallocated',
      amountDelta: moveAmount,
      resultingAmount: targetAllocation.amount,
      note: `Reallocated from ${source.name}`,
      createdAt: nowIso,
    };

    const wallet = state.wallets.find((w) => w.id === source.walletId);
    const updatedWallets = wallet
      ? [
          {
            ...wallet,
            reservedBalance: computeWalletReservedTotal(wallet.id, nextReserves),
          },
        ]
      : [];

    set((s) => ({
      wallets:
        updatedWallets.length > 0
          ? s.wallets.map((w) =>
              w.id === updatedWallets[0].id ? updatedWallets[0] : w
            )
          : s.wallets,
      reserves: nextReserves,
      reserveHistory: [histIn, histOut, ...s.reserveHistory],
    }));

    saveReserveState(
      updatedWallets,
      [updatedSource, targetAllocation],
      [histIn, histOut]
    ).catch(() => {});

    return { ok: true };
  },
}));
