import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_TRANSACTIONS, INITIAL_WALLETS } from '../data/mockFinanceData';
import {
  ReserveAllocation,
  ReserveHistoryEntry,
  Transaction,
  Wallet,
  WalletAdjustment,
} from '../types/finance';
import { migrateLegacyReserves } from '../utils/reserveMigration';

const WEB_WALLETS_KEY = 'purplepocket-wallets-v1';
const WEB_ADJUSTMENTS_KEY = 'purplepocket-wallet-adjustments-v1';
const WEB_RESERVES_KEY = 'purplepocket-reserves-v1';
const WEB_RESERVE_HISTORY_KEY = 'purplepocket-reserve-history-v1';
const WEB_RESERVE_MIGRATED_KEY = 'purplepocket-reserve-migrated-wallets-v1';
const WEB_TRANSACTIONS_KEY = 'purplepocket-transactions-v1';
const WEB_TRANSACTIONS_SEEDED_KEY = 'purplepocket-transactions-seeded-v1';

export async function loadPersistedWallets(): Promise<{
  wallets: Wallet[];
  adjustments: WalletAdjustment[];
  reserves: ReserveAllocation[];
  reserveHistory: ReserveHistoryEntry[];
  transactions: Transaction[];
}> {
  try {
    const [rawWallets, rawAdj, rawReserves, rawHist, rawMigrated, rawTx, rawTxSeeded] =
      await Promise.all([
        AsyncStorage.getItem(WEB_WALLETS_KEY),
        AsyncStorage.getItem(WEB_ADJUSTMENTS_KEY),
        AsyncStorage.getItem(WEB_RESERVES_KEY),
        AsyncStorage.getItem(WEB_RESERVE_HISTORY_KEY),
        AsyncStorage.getItem(WEB_RESERVE_MIGRATED_KEY),
        AsyncStorage.getItem(WEB_TRANSACTIONS_KEY),
        AsyncStorage.getItem(WEB_TRANSACTIONS_SEEDED_KEY),
      ]);

    const wallets: Wallet[] = rawWallets
      ? (JSON.parse(rawWallets) as Wallet[])
      : INITIAL_WALLETS;

    if (!rawWallets) {
      await AsyncStorage.setItem(WEB_WALLETS_KEY, JSON.stringify(INITIAL_WALLETS));
    }

    let transactions: Transaction[];
    if (rawTx) {
      transactions = JSON.parse(rawTx) as Transaction[];
    } else if (!rawTxSeeded) {
      transactions = INITIAL_TRANSACTIONS;
      await Promise.all([
        AsyncStorage.setItem(WEB_TRANSACTIONS_KEY, JSON.stringify(INITIAL_TRANSACTIONS)),
        AsyncStorage.setItem(WEB_TRANSACTIONS_SEEDED_KEY, '1'),
      ]);
    } else {
      transactions = [];
    }

    const adjustments: WalletAdjustment[] = rawAdj
      ? (JSON.parse(rawAdj) as WalletAdjustment[])
      : [];
    let reserves: ReserveAllocation[] = rawReserves
      ? (JSON.parse(rawReserves) as ReserveAllocation[])
      : [];
    let reserveHistory: ReserveHistoryEntry[] = rawHist
      ? (JSON.parse(rawHist) as ReserveHistoryEntry[])
      : [];
    const migratedList: string[] = rawMigrated ? (JSON.parse(rawMigrated) as string[]) : [];
    const migratedSet = new Set(migratedList);

    const migration = migrateLegacyReserves(wallets, reserves, migratedSet);
    if (migration.newReserves.length > 0) {
      reserves = [...reserves, ...migration.newReserves];
      reserveHistory = [...migration.newHistory, ...reserveHistory];
      const nextMigrated = Array.from(
        new Set([...migratedList, ...migration.newlyMigratedWalletIds])
      );
      await Promise.all([
        AsyncStorage.setItem(WEB_RESERVES_KEY, JSON.stringify(reserves)),
        AsyncStorage.setItem(WEB_RESERVE_HISTORY_KEY, JSON.stringify(reserveHistory)),
        AsyncStorage.setItem(WEB_RESERVE_MIGRATED_KEY, JSON.stringify(nextMigrated)),
      ]);
    }

    return { wallets, adjustments, reserves, reserveHistory, transactions };
  } catch {
    return {
      wallets: INITIAL_WALLETS,
      adjustments: [],
      reserves: [],
      reserveHistory: [],
      transactions: INITIAL_TRANSACTIONS,
    };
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

export async function saveReserveState(
  updatedWallets: Wallet[],
  updatedAllocations: ReserveAllocation[],
  newHistoryEntries: ReserveHistoryEntry[]
): Promise<void> {
  const [rawWallets, rawReserves, rawHist] = await Promise.all([
    AsyncStorage.getItem(WEB_WALLETS_KEY),
    AsyncStorage.getItem(WEB_RESERVES_KEY),
    AsyncStorage.getItem(WEB_RESERVE_HISTORY_KEY),
  ]);

  const walletList: Wallet[] = rawWallets ? JSON.parse(rawWallets) : [];
  updatedWallets.forEach((uw) => {
    const idx = walletList.findIndex((w) => w.id === uw.id);
    if (idx >= 0) walletList[idx] = uw;
    else walletList.push(uw);
  });

  const reserveList: ReserveAllocation[] = rawReserves ? JSON.parse(rawReserves) : [];
  updatedAllocations.forEach((ua) => {
    const idx = reserveList.findIndex((r) => r.id === ua.id);
    if (idx >= 0) reserveList[idx] = ua;
    else reserveList.push(ua);
  });

  const histList: ReserveHistoryEntry[] = rawHist ? JSON.parse(rawHist) : [];
  const nextHist = [...newHistoryEntries, ...histList];

  await Promise.all([
    AsyncStorage.setItem(WEB_WALLETS_KEY, JSON.stringify(walletList)),
    AsyncStorage.setItem(WEB_RESERVES_KEY, JSON.stringify(reserveList)),
    AsyncStorage.setItem(WEB_RESERVE_HISTORY_KEY, JSON.stringify(nextHist)),
  ]);
}

export async function saveTransactionRecord(tx: Transaction): Promise<void> {
  const raw = await AsyncStorage.getItem(WEB_TRANSACTIONS_KEY);
  const list: Transaction[] = raw ? JSON.parse(raw) : [];
  list.unshift(tx);
  await AsyncStorage.setItem(WEB_TRANSACTIONS_KEY, JSON.stringify(list));
}

export async function saveTransactionsBulkRecords(txs: Transaction[]): Promise<void> {
  if (txs.length === 0) return;
  const raw = await AsyncStorage.getItem(WEB_TRANSACTIONS_KEY);
  const list: Transaction[] = raw ? JSON.parse(raw) : [];
  await AsyncStorage.setItem(
    WEB_TRANSACTIONS_KEY,
    JSON.stringify([...txs, ...list])
  );
}
