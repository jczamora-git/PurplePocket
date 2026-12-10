import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_WALLETS } from '../data/mockFinanceData';
import { Wallet, WalletAdjustment } from '../types/finance';

const WEB_WALLETS_KEY = 'purplepocket-wallets-v1';
const WEB_ADJUSTMENTS_KEY = 'purplepocket-wallet-adjustments-v1';

export async function loadPersistedWallets(): Promise<{
  wallets: Wallet[];
  adjustments: WalletAdjustment[];
}> {
  try {
    const rawWallets = await AsyncStorage.getItem(WEB_WALLETS_KEY);
    const rawAdj = await AsyncStorage.getItem(WEB_ADJUSTMENTS_KEY);
    if (!rawWallets) {
      await AsyncStorage.setItem(WEB_WALLETS_KEY, JSON.stringify(INITIAL_WALLETS));
      return { wallets: INITIAL_WALLETS, adjustments: [] };
    }
    return {
      wallets: JSON.parse(rawWallets) as Wallet[],
      adjustments: rawAdj ? (JSON.parse(rawAdj) as WalletAdjustment[]) : [],
    };
  } catch {
    return { wallets: INITIAL_WALLETS, adjustments: [] };
  }
}

export async function saveWalletRecord(wallet: Wallet): Promise<void> {
  const raw = await AsyncStorage.getItem(WEB_WALLETS_KEY);
  const list: Wallet[] = raw ? JSON.parse(raw) : [];
  const idx = list.findIndex((w) => w.id === wallet.id);
  if (idx >= 0) list[idx] = wallet;
  else list.push(wallet);
  await AsyncStorage.setItem(WEB_WALLETS_KEY, JSON.stringify(list));
}

export async function deleteWalletRecord(walletId: string): Promise<void> {
  const raw = await AsyncStorage.getItem(WEB_WALLETS_KEY);
  const list: Wallet[] = raw ? JSON.parse(raw) : [];
  await AsyncStorage.setItem(
    WEB_WALLETS_KEY,
    JSON.stringify(list.filter((w) => w.id !== walletId))
  );
}

export async function saveWalletAdjustmentRecord(
  adj: WalletAdjustment
): Promise<void> {
  const raw = await AsyncStorage.getItem(WEB_ADJUSTMENTS_KEY);
  const list: WalletAdjustment[] = raw ? JSON.parse(raw) : [];
  list.unshift(adj);
  await AsyncStorage.setItem(WEB_ADJUSTMENTS_KEY, JSON.stringify(list));
}
