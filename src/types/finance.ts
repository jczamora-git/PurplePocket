export type TransactionType = 'expense' | 'income' | 'transfer';

export type JournalViewMode = 'feed' | 'compact' | 'sheet';

export type FinancialPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type MoneyStatus =
  | 'pending'
  | 'partially_received'
  | 'received'
  | 'upcoming'
  | 'overdue'
  | 'paid';

export type PlanPriority = 'low' | 'medium' | 'high';
export type PlanStatus = 'active' | 'paused' | 'completed';

export type WalletType = 'cash' | 'ewallet' | 'bank' | 'savings' | 'other';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  openingBalance: number;
  reservedBalance: number;
  currency: string;
  accentColor: string;
  icon: string;
  institution?: string;
  description?: string;
  archived?: boolean;
}

export interface WalletAdjustment {
  id: string;
  walletId: string;
  previousBalance: number;
  newBalance: number;
  reason: string;
  date: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface Subcategory {
  id: string;
  parentId: string;
  name: string;
}

export interface TransactionPhoto {
  id: string;
  uri: string;
  width?: number;
  height?: number;
  createdAt?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  subcategoryId?: string;
  subcategoryName?: string;
  walletId: string;
  walletName: string;
  toWalletId?: string;
  toWalletName?: string;
  date: string; // ISO date string YYYY-MM-DD or full ISO
  hasReceipt?: boolean;
  receiptLabel?: string;
  photoUri?: string;
  photoWidth?: number;
  photoHeight?: number;
  photoCreatedAt?: string;
  photos?: TransactionPhoto[];
  isDraft?: boolean;
}

export interface ExpectedIncome {
  id: string;
  title: string;
  source: string;
  amount: number;
  receivedAmount: number;
  expectedDate?: string; // Optional date
  walletId: string;
  walletName: string;
  status: Extract<MoneyStatus, 'pending' | 'partially_received' | 'received'>;
  notes?: string;
}

export interface BillPayable {
  id: string;
  title: string;
  payee: string;
  amount: number;
  dueDate: string;
  walletId: string;
  walletName: string;
  categoryName: string;
  status: Extract<MoneyStatus, 'upcoming' | 'overdue' | 'paid'>;
  recurring?: 'monthly' | 'weekly' | 'yearly' | 'once';
  notes?: string;
}

export interface PlanTask {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

export interface PlanAlternative {
  id: 'A' | 'B';
  label: string;
  title: string;
  summary: string;
  estimatedCost: number;
  timelineNote: string;
}

export interface FinancialPlan {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  savedAmount: number;
  targetDate?: string;
  priority: PlanPriority;
  status: PlanStatus;
  selectedAlternative: 'A' | 'B';
  alternatives: PlanAlternative[];
  tasks: PlanTask[];
  categoryName: string;
}

export type CurrencyCode = 'PHP' | 'USD' | 'EUR' | 'JPY' | 'SGD';
export type DateFormatPreference = 'MMM d, yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';

export type ReservePurposeType =
  | 'bill'
  | 'emergency'
  | 'goal'
  | 'purchase'
  | 'custom';

export type ReserveStatus = 'active' | 'released' | 'reallocated';

export interface ReserveAllocation {
  id: string;
  walletId: string;
  name: string;
  purposeType: ReservePurposeType;
  amount: number;
  icon: string;
  accentColor: string;
  linkedBillId?: string;
  linkedGoalId?: string;
  targetDate?: string;
  notes?: string;
  status: ReserveStatus;
  isLegacy?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ReserveHistoryAction =
  | 'created'
  | 'updated'
  | 'increased'
  | 'decreased'
  | 'released_partial'
  | 'released_full'
  | 'reallocated'
  | 'migrated';

export interface ReserveHistoryEntry {
  id: string;
  allocationId: string;
  walletId: string;
  action: ReserveHistoryAction;
  amountDelta: number;
  resultingAmount: number;
  note?: string;
  createdAt: string;
}
