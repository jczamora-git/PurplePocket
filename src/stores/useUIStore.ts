import { create } from 'zustand';

export type QuickAddActionType =
  | 'expense'
  | 'income'
  | 'bill'
  | 'transfer'
  | 'plan';

interface UIState {
  quickAddMenuOpen: boolean;
  activeQuickAddForm: QuickAddActionType | null;
  openQuickAddMenu: () => void;
  closeQuickAddMenu: () => void;
  openQuickAddForm: (action: QuickAddActionType) => void;
  closeQuickAddForm: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  quickAddMenuOpen: false,
  activeQuickAddForm: null,
  openQuickAddMenu: () => set({ quickAddMenuOpen: true }),
  closeQuickAddMenu: () => set({ quickAddMenuOpen: false }),
  openQuickAddForm: (action) =>
    set({ quickAddMenuOpen: false, activeQuickAddForm: action }),
  closeQuickAddForm: () => set({ activeQuickAddForm: null }),
}));
