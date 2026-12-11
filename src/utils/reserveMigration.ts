import { ReserveAllocation, ReserveHistoryEntry, Wallet } from '../types/finance';
import { roundMoney, sumMoney } from './money';

export function migrateLegacyReserves(
  wallets: Wallet[],
  existingReserves: ReserveAllocation[],
  migratedWalletIds: Set<string>,
  nowIso: string = new Date().toISOString()
): {
  newReserves: ReserveAllocation[];
  newHistory: ReserveHistoryEntry[];
  newlyMigratedWalletIds: string[];
} {
  const newReserves: ReserveAllocation[] = [];
  const newHistory: ReserveHistoryEntry[] = [];
  const newlyMigratedWalletIds: string[] = [];

  for (const w of wallets) {
    const legacyId = `res-legacy-${w.id}`;
    const alreadyHasLegacy = existingReserves.some((r) => r.id === legacyId);
    const alreadyHasActive = existingReserves.some(
      (r) => r.walletId === w.id && r.status === 'active'
    );

    if (
      w.reservedBalance > 0 &&
      !migratedWalletIds.has(w.id) &&
      !alreadyHasLegacy &&
      !alreadyHasActive
    ) {
      const amt = roundMoney(w.reservedBalance);
      newReserves.push({
        id: legacyId,
        walletId: w.id,
        name: 'Existing Reserved Funds',
        purposeType: 'custom',
        amount: amt,
        icon: w.icon || 'piggy-bank',
        accentColor: w.accentColor || '#9FA1FF',
        notes: 'Preserved automatically from existing wallet reserved balance',
        status: 'active',
        isLegacy: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      newHistory.push({
        id: `hist-legacy-${w.id}`,
        allocationId: legacyId,
        walletId: w.id,
        action: 'migrated',
        amountDelta: amt,
        resultingAmount: amt,
        note: 'Preserved existing reserved balance',
        createdAt: nowIso,
      });

      newlyMigratedWalletIds.push(w.id);
    }
  }

  return { newReserves, newHistory, newlyMigratedWalletIds };
}

export function computeWalletReservedTotal(
  walletId: string,
  allocations: ReserveAllocation[]
): number {
  return sumMoney(
    allocations
      .filter((a) => a.walletId === walletId && a.status === 'active')
      .map((a) => a.amount)
  );
}
