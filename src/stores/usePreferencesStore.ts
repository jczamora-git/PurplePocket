import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ThemeMode } from '../theme/tokens';
import { CurrencyCode, DateFormatPreference, JournalViewMode } from '../types/finance';

interface PreferencesState {
  themeMode: ThemeMode;
  currency: CurrencyCode;
  dateFormat: DateFormatPreference;
  defaultJournalView: JournalViewMode;
  hideBalances: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setDateFormat: (format: DateFormatPreference) => void;
  setDefaultJournalView: (view: JournalViewMode) => void;
  toggleHideBalances: () => void;
  setHideBalances: (hidden: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      currency: 'PHP',
      dateFormat: 'MMM d, yyyy',
      defaultJournalView: 'feed',
      hideBalances: false,
      setThemeMode: (themeMode) => set({ themeMode }),
      setCurrency: (currency) => set({ currency }),
      setDateFormat: (dateFormat) => set({ dateFormat }),
      setDefaultJournalView: (defaultJournalView) => set({ defaultJournalView }),
      toggleHideBalances: () => set((state) => ({ hideBalances: !state.hideBalances })),
      setHideBalances: (hideBalances) => set({ hideBalances }),
    }),
    {
      name: 'purplepocket-preferences-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
