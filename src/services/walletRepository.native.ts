import * as SQLite from 'expo-sqlite';
import { INITIAL_WALLETS } from '../data/mockFinanceData';
import { Wallet, WalletAdjustment } from '../types/finance';

let cachedDb: SQLite.SQLiteDatabase | null = null;

function getDb(): SQLite.SQLiteDatabase {
  if (cachedDb) return cachedDb;

  const db = SQLite.openDatabaseSync('purplepocket.db');
  db.execSync(`
    CREATE TABLE IF NOT EXISTS wallets (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      balance REAL NOT NULL DEFAULT 0,
      opening_balance REAL NOT NULL DEFAULT 0,
      reserved_balance REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'PHP',
      accent_color TEXT NOT NULL DEFAULT '#9FA1FF',
      icon TEXT NOT NULL DEFAULT 'wallet',
      institution TEXT,
      description TEXT,
      archived INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS wallet_adjustments (
      id TEXT PRIMARY KEY NOT NULL,
      wallet_id TEXT NOT NULL,
      previous_balance REAL NOT NULL,
      new_balance REAL NOT NULL,
      reason TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);

  cachedDb = db;
  return db;
}

export async function loadPersistedWallets(): Promise<{
  wallets: Wallet[];
  adjustments: WalletAdjustment[];
}> {
  const db = getDb();
  const rows = db.getAllSync<{
    id: string;
    name: string;
    type: Wallet['type'];
    balance: number;
    opening_balance: number;
    reserved_balance: number;
    currency: string;
    accent_color: string;
    icon: string;
    institution: string | null;
    description: string | null;
    archived: number;
  }>('SELECT * FROM wallets ORDER BY rowid ASC');

  if (rows.length === 0) {
    for (const w of INITIAL_WALLETS) {
      await saveWalletRecord(w);
    }
    return { wallets: INITIAL_WALLETS, adjustments: [] };
  }

  const wallets: Wallet[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    balance: r.balance,
    openingBalance: r.opening_balance,
    reservedBalance: r.reserved_balance,
    currency: r.currency,
    accentColor: r.accent_color,
    icon: r.icon,
    institution: r.institution ?? undefined,
    description: r.description ?? undefined,
    archived: r.archived === 1,
  }));

  const adjRows = db.getAllSync<{
    id: string;
    wallet_id: string;
    previous_balance: number;
    new_balance: number;
    reason: string;
    date: string;
  }>('SELECT * FROM wallet_adjustments ORDER BY date DESC');

  const adjustments: WalletAdjustment[] = adjRows.map((a) => ({
    id: a.id,
    walletId: a.wallet_id,
    previousBalance: a.previous_balance,
    newBalance: a.new_balance,
    reason: a.reason,
    date: a.date,
  }));

  return { wallets, adjustments };
}

export async function saveWalletRecord(wallet: Wallet): Promise<void> {
  const db = getDb();
  db.runSync(
    `INSERT OR REPLACE INTO wallets
      (id, name, type, balance, opening_balance, reserved_balance, currency, accent_color, icon, institution, description, archived)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      wallet.id,
      wallet.name,
      wallet.type,
      wallet.balance,
      wallet.openingBalance,
      wallet.reservedBalance,
      wallet.currency,
      wallet.accentColor,
      wallet.icon,
      wallet.institution ?? null,
      wallet.description ?? null,
      wallet.archived ? 1 : 0,
    ]
  );
}

export async function deleteWalletRecord(walletId: string): Promise<void> {
  const db = getDb();
  db.runSync('DELETE FROM wallets WHERE id = ?', [walletId]);
}

export async function saveWalletAdjustmentRecord(
  adj: WalletAdjustment
): Promise<void> {
  const db = getDb();
  db.runSync(
    `INSERT INTO wallet_adjustments (id, wallet_id, previous_balance, new_balance, reason, date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [adj.id, adj.walletId, adj.previousBalance, adj.newBalance, adj.reason, adj.date]
  );
}
