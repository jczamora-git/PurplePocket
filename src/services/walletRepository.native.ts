import * as SQLite from 'expo-sqlite';
import { INITIAL_TRANSACTIONS, INITIAL_WALLETS } from '../data/mockFinanceData';
import {
  ReserveAllocation,
  ReserveHistoryEntry,
  Transaction,
  TransactionPhoto,
  Wallet,
  WalletAdjustment,
} from '../types/finance';
import { migrateLegacyReserves } from '../utils/reserveMigration';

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

    CREATE TABLE IF NOT EXISTS reserve_allocations (
      id TEXT PRIMARY KEY NOT NULL,
      wallet_id TEXT NOT NULL,
      name TEXT NOT NULL,
      purpose_type TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      icon TEXT NOT NULL DEFAULT 'piggy-bank',
      accent_color TEXT NOT NULL DEFAULT '#9FA1FF',
      linked_bill_id TEXT,
      linked_goal_id TEXT,
      target_date TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      is_legacy INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reserve_history (
      id TEXT PRIMARY KEY NOT NULL,
      allocation_id TEXT NOT NULL,
      wallet_id TEXT NOT NULL,
      action TEXT NOT NULL,
      amount_delta REAL NOT NULL,
      resulting_amount REAL NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reserve_migrated_wallets (
      wallet_id TEXT PRIMARY KEY NOT NULL,
      migrated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      subcategory_id TEXT,
      subcategory_name TEXT,
      wallet_id TEXT NOT NULL,
      wallet_name TEXT NOT NULL,
      to_wallet_id TEXT,
      to_wallet_name TEXT,
      date TEXT NOT NULL,
      has_receipt INTEGER NOT NULL DEFAULT 0,
      receipt_label TEXT,
      photo_uri TEXT,
      photo_width INTEGER,
      photo_height INTEGER,
      photo_created_at TEXT,
      photos_json TEXT
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  try {
    db.execSync('ALTER TABLE transactions ADD COLUMN photos_json TEXT;');
  } catch {
    // Column already exists on newer databases
  }

  cachedDb = db;
  return db;
}

function upsertReserveStmt(db: SQLite.SQLiteDatabase, r: ReserveAllocation) {
  db.runSync(
    `INSERT OR REPLACE INTO reserve_allocations
      (id, wallet_id, name, purpose_type, amount, icon, accent_color, linked_bill_id, linked_goal_id, target_date, notes, status, is_legacy, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      r.id,
      r.walletId,
      r.name,
      r.purposeType,
      r.amount,
      r.icon,
      r.accentColor,
      r.linkedBillId ?? null,
      r.linkedGoalId ?? null,
      r.targetDate ?? null,
      r.notes ?? null,
      r.status,
      r.isLegacy ? 1 : 0,
      r.createdAt,
      r.updatedAt,
    ]
  );
}

function insertHistoryStmt(db: SQLite.SQLiteDatabase, h: ReserveHistoryEntry) {
  db.runSync(
    `INSERT OR IGNORE INTO reserve_history
      (id, allocation_id, wallet_id, action, amount_delta, resulting_amount, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      h.id,
      h.allocationId,
      h.walletId,
      h.action,
      h.amountDelta,
      h.resultingAmount,
      h.note ?? null,
      h.createdAt,
    ]
  );
}

function insertTransactionStmt(db: SQLite.SQLiteDatabase, tx: Transaction) {
  const photosJson =
    tx.photos && tx.photos.length > 0 ? JSON.stringify(tx.photos) : null;
  const primaryPhoto = tx.photos?.[0];
  db.runSync(
    `INSERT OR REPLACE INTO transactions
      (id, type, amount, title, description, category_id, category_name, subcategory_id, subcategory_name, wallet_id, wallet_name, to_wallet_id, to_wallet_name, date, has_receipt, receipt_label, photo_uri, photo_width, photo_height, photo_created_at, photos_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tx.id,
      tx.type,
      tx.amount,
      tx.title,
      tx.description,
      tx.categoryId,
      tx.categoryName,
      tx.subcategoryId ?? null,
      tx.subcategoryName ?? null,
      tx.walletId,
      tx.walletName,
      tx.toWalletId ?? null,
      tx.toWalletName ?? null,
      tx.date,
      tx.hasReceipt ? 1 : 0,
      tx.receiptLabel ?? null,
      primaryPhoto?.uri ?? tx.photoUri ?? null,
      primaryPhoto?.width ?? tx.photoWidth ?? null,
      primaryPhoto?.height ?? tx.photoHeight ?? null,
      primaryPhoto?.createdAt ?? tx.photoCreatedAt ?? null,
      photosJson,
    ]
  );
}

export async function loadPersistedWallets(): Promise<{
  wallets: Wallet[];
  adjustments: WalletAdjustment[];
  reserves: ReserveAllocation[];
  reserveHistory: ReserveHistoryEntry[];
  transactions: Transaction[];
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
  }

  const effectiveRows =
    rows.length > 0
      ? rows
      : INITIAL_WALLETS.map((w) => ({
          id: w.id,
          name: w.name,
          type: w.type,
          balance: w.balance,
          opening_balance: w.openingBalance,
          reserved_balance: w.reservedBalance,
          currency: w.currency,
          accent_color: w.accentColor,
          icon: w.icon,
          institution: w.institution ?? null,
          description: w.description ?? null,
          archived: w.archived ? 1 : 0,
        }));

  const wallets: Wallet[] = effectiveRows.map((r) => ({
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

  const resRows = db.getAllSync<{
    id: string;
    wallet_id: string;
    name: string;
    purpose_type: ReserveAllocation['purposeType'];
    amount: number;
    icon: string;
    accent_color: string;
    linked_bill_id: string | null;
    linked_goal_id: string | null;
    target_date: string | null;
    notes: string | null;
    status: ReserveAllocation['status'];
    is_legacy: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM reserve_allocations ORDER BY created_at DESC');

  let reserves: ReserveAllocation[] = resRows.map((r) => ({
    id: r.id,
    walletId: r.wallet_id,
    name: r.name,
    purposeType: r.purpose_type,
    amount: r.amount,
    icon: r.icon,
    accentColor: r.accent_color,
    linkedBillId: r.linked_bill_id ?? undefined,
    linkedGoalId: r.linked_goal_id ?? undefined,
    targetDate: r.target_date ?? undefined,
    notes: r.notes ?? undefined,
    status: r.status,
    isLegacy: r.is_legacy === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));

  const histRows = db.getAllSync<{
    id: string;
    allocation_id: string;
    wallet_id: string;
    action: ReserveHistoryEntry['action'];
    amount_delta: number;
    resulting_amount: number;
    note: string | null;
    created_at: string;
  }>('SELECT * FROM reserve_history ORDER BY created_at DESC');

  let reserveHistory: ReserveHistoryEntry[] = histRows.map((h) => ({
    id: h.id,
    allocationId: h.allocation_id,
    walletId: h.wallet_id,
    action: h.action,
    amountDelta: h.amount_delta,
    resultingAmount: h.resulting_amount,
    note: h.note ?? undefined,
    createdAt: h.created_at,
  }));

  const migratedRows = db.getAllSync<{ wallet_id: string }>(
    'SELECT wallet_id FROM reserve_migrated_wallets'
  );
  const migratedSet = new Set(migratedRows.map((m) => m.wallet_id));
  const nowIso = new Date().toISOString();
  const migration = migrateLegacyReserves(wallets, reserves, migratedSet, nowIso);

  if (migration.newReserves.length > 0) {
    db.withTransactionSync(() => {
      migration.newReserves.forEach((r) => upsertReserveStmt(db, r));
      migration.newHistory.forEach((h) => insertHistoryStmt(db, h));
      migration.newlyMigratedWalletIds.forEach((wId) => {
        db.runSync(
          'INSERT OR IGNORE INTO reserve_migrated_wallets (wallet_id, migrated_at) VALUES (?, ?)',
          [wId, nowIso]
        );
      });
    });
    reserves = [...reserves, ...migration.newReserves];
    reserveHistory = [...migration.newHistory, ...reserveHistory];
  }

  const seededRow = db.getFirstSync<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = 'transactions_seeded'"
  );
  const txRows = db.getAllSync<{
    id: string;
    type: Transaction['type'];
    amount: number;
    title: string;
    description: string;
    category_id: string;
    category_name: string;
    subcategory_id: string | null;
    subcategory_name: string | null;
    wallet_id: string;
    wallet_name: string;
    to_wallet_id: string | null;
    to_wallet_name: string | null;
    date: string;
    has_receipt: number;
    receipt_label: string | null;
    photo_uri: string | null;
    photo_width: number | null;
    photo_height: number | null;
    photo_created_at: string | null;
    photos_json: string | null;
  }>('SELECT * FROM transactions ORDER BY date DESC, rowid DESC');

  let transactions: Transaction[];
  if (txRows.length === 0 && !seededRow) {
    db.withTransactionSync(() => {
      INITIAL_TRANSACTIONS.forEach((t) => insertTransactionStmt(db, t));
      db.runSync(
        "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('transactions_seeded', '1')"
      );
    });
    transactions = INITIAL_TRANSACTIONS;
  } else {
    transactions = txRows.map((t) => {
      let parsedPhotos: TransactionPhoto[] | undefined;
      if (t.photos_json) {
        try {
          const arr = JSON.parse(t.photos_json);
          if (Array.isArray(arr) && arr.length > 0) {
            parsedPhotos = arr as TransactionPhoto[];
          }
        } catch {
          parsedPhotos = undefined;
        }
      }
      return {
        id: t.id,
        type: t.type,
        amount: t.amount,
        title: t.title,
        description: t.description,
        categoryId: t.category_id,
        categoryName: t.category_name,
        subcategoryId: t.subcategory_id ?? undefined,
        subcategoryName: t.subcategory_name ?? undefined,
        walletId: t.wallet_id,
        walletName: t.wallet_name,
        toWalletId: t.to_wallet_id ?? undefined,
        toWalletName: t.to_wallet_name ?? undefined,
        date: t.date,
        hasReceipt: t.has_receipt === 1,
        receiptLabel: t.receipt_label ?? undefined,
        photoUri: t.photo_uri ?? undefined,
        photoWidth: t.photo_width ?? undefined,
        photoHeight: t.photo_height ?? undefined,
        photoCreatedAt: t.photo_created_at ?? undefined,
        photos: parsedPhotos,
      };
    });
  }

  return { wallets, adjustments, reserves, reserveHistory, transactions };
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

export async function saveReserveState(
  updatedWallets: Wallet[],
  updatedAllocations: ReserveAllocation[],
  newHistoryEntries: ReserveHistoryEntry[]
): Promise<void> {
  const db = getDb();
  db.withTransactionSync(() => {
    updatedWallets.forEach((w) => {
      db.runSync('UPDATE wallets SET reserved_balance = ? WHERE id = ?', [
        w.reservedBalance,
        w.id,
      ]);
    });
    updatedAllocations.forEach((r) => upsertReserveStmt(db, r));
    newHistoryEntries.forEach((h) => insertHistoryStmt(db, h));
  });
}

export async function saveTransactionRecord(tx: Transaction): Promise<void> {
  const db = getDb();
  insertTransactionStmt(db, tx);
}

export async function saveTransactionsBulkRecords(txs: Transaction[]): Promise<void> {
  if (txs.length === 0) return;
  const db = getDb();
  db.withTransactionSync(() => {
    txs.forEach((t) => insertTransactionStmt(db, t));
  });
}
