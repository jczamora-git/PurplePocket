import {
  ArrowRightLeft,
  Edit3,
  PiggyBank,
  Receipt,
  ShieldAlert,
  ShoppingBag,
  SlidersHorizontal,
  Target,
  Unlock,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CurrencyText, WalletSelector } from '../../components/finance';
import {
  AppSheetHost,
  SheetFormContainer,
  useSheetNavigator,
} from '../../components/sheet';
import {
  AppButton,
  AppCard,
  AppInput,
  AppSelect,
  AppText,
  ConfirmDialog,
  DatePicker,
  MoneyInput,
  StatusBadge,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { ReserveAllocation, ReservePurposeType } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { roundMoney, subMoney, toCents } from '../../utils/money';

export const PURPOSE_OPTIONS: { label: string; value: ReservePurposeType }[] = [
  { label: 'Bill', value: 'bill' },
  { label: 'Emergency Fund', value: 'emergency' },
  { label: 'Savings Goal', value: 'goal' },
  { label: 'Planned Purchase', value: 'purchase' },
  { label: 'Custom', value: 'custom' },
];

export function getPurposeMeta(purposeType: ReservePurposeType): {
  label: string;
  icon: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
} {
  switch (purposeType) {
    case 'bill':
      return { label: 'Bill', icon: 'receipt', Icon: Receipt };
    case 'emergency':
      return { label: 'Emergency Fund', icon: 'shield', Icon: ShieldAlert };
    case 'goal':
      return { label: 'Savings Goal', icon: 'target', Icon: Target };
    case 'purchase':
      return { label: 'Planned Purchase', icon: 'shopping-bag', Icon: ShoppingBag };
    default:
      return { label: 'Custom', icon: 'piggy-bank', Icon: PiggyBank };
  }
}

export function CreateReserveSheet({
  visible,
  onClose,
  initialWalletId,
}: {
  visible: boolean;
  onClose: () => void;
  initialWalletId?: string;
}) {
  const { colors, radii, spacing } = useTheme();
  const allWallets = useFinanceStore((s) => s.wallets);
  const activeWallets = useMemo(() => allWallets.filter((w) => !w.archived), [allWallets]);
  const bills = useFinanceStore((s) => s.bills);
  const plans = useFinanceStore((s) => s.plans);
  const createReserve = useFinanceStore((s) => s.createReserve);

  const [walletId, setWalletId] = useState(initialWalletId ?? activeWallets[0]?.id ?? '');
  const [name, setName] = useState('');
  const [purposeType, setPurposeType] = useState<ReservePurposeType>('bill');
  const [amount, setAmount] = useState('');
  const [targetDate, setTargetDate] = useState<string | undefined>(undefined);
  const [linkedBillId, setLinkedBillId] = useState<string | undefined>(undefined);
  const [linkedGoalId, setLinkedGoalId] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setWalletId(initialWalletId ?? activeWallets[0]?.id ?? '');
      setName('');
      setPurposeType('bill');
      setAmount('');
      setTargetDate(undefined);
      setLinkedBillId(undefined);
      setLinkedGoalId(undefined);
      setNotes('');
      setError(null);
    }
  }, [visible, initialWalletId, activeWallets]);

  const selectedWallet = activeWallets.find((w) => w.id === walletId);
  const currentAvailable = selectedWallet
    ? Math.max(0, subMoney(selectedWallet.balance, selectedWallet.reservedBalance))
    : 0;
  const reserveAmt = Number(amount || '0');
  const validAmt = Number.isFinite(reserveAmt) && reserveAmt > 0 ? roundMoney(reserveAmt) : 0;
  const afterReserving = subMoney(currentAvailable, validAmt);
  const exceedsAvailable = toCents(validAmt) > toCents(currentAvailable);

  const handleSave = () => {
    const meta = getPurposeMeta(purposeType);
    const res = createReserve({
      walletId,
      name,
      purposeType,
      amount: validAmt,
      icon: meta.icon,
      accentColor: selectedWallet?.accentColor ?? '#9FA1FF',
      linkedBillId: purposeType === 'bill' ? linkedBillId : undefined,
      linkedGoalId: purposeType === 'goal' ? linkedGoalId : undefined,
      targetDate,
      notes,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to create reserve.');
      return;
    }
    onClose();
  };

  return (
    <AppSheetHost
      visible={visible}
      onClose={onClose}
      title="Add Reserve"
      subtitle="Allocate existing wallet funds without moving money"
    >
      <SheetFormContainer>
        {error ? (
          <AppText variant="caption" tone="expense">
            {error}
          </AppText>
        ) : null}

        <WalletSelector
          label="Source Wallet"
          selectedId={walletId}
          onSelect={(id) => {
            setWalletId(id);
            setError(null);
          }}
        />

        <AppInput
          label="Purpose Name"
          placeholder="e.g. Rent Reserve, Emergency Buffer"
          value={name}
          onChangeText={(t) => {
            setName(t);
            setError(null);
          }}
        />

        <AppSelect<ReservePurposeType>
          label="Purpose Type"
          value={purposeType}
          onChange={setPurposeType}
          options={PURPOSE_OPTIONS}
        />

        <MoneyInput
          label="Amount to Reserve"
          value={amount}
          onChangeText={(v) => {
            setAmount(v);
            setError(null);
          }}
        />

        {/* Live Availability Preview */}
        <View
          style={[
            styles.previewBox,
            {
              backgroundColor: colors.surfaceSubtle,
              borderRadius: radii.md,
              padding: spacing.md,
              borderColor: exceedsAvailable ? colors.danger : colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.previewRow}>
            <AppText variant="caption" tone="muted">
              Current Available
            </AppText>
            <CurrencyText amount={currentAvailable} variant="captionMedium" />
          </View>
          <View style={styles.previewRow}>
            <AppText variant="caption" tone="muted">
              Amount to Reserve
            </AppText>
            <CurrencyText amount={validAmt} variant="captionMedium" tone="brand" />
          </View>
          <View
            style={[
              styles.previewRow,
              {
                paddingTop: spacing.xs,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.divider,
              },
            ]}
          >
            <AppText variant="captionMedium">Available After Reserving</AppText>
            <CurrencyText
              amount={afterReserving}
              variant="bodySemiBold"
              tone={exceedsAvailable ? 'expense' : 'income'}
            />
          </View>
        </View>

        <DatePicker
          label="Target / Due Date (Optional)"
          value={targetDate}
          allowClear
          placeholder="No target date"
          onChange={setTargetDate}
        />

        {purposeType === 'bill' && bills.length > 0 ? (
          <AppSelect
            label="Link to Bill (Optional)"
            value={linkedBillId}
            onChange={setLinkedBillId}
            placeholder="None"
            options={bills.map((b) => ({ label: `${b.title} (${b.payee})`, value: b.id }))}
          />
        ) : null}

        {purposeType === 'goal' && plans.length > 0 ? (
          <AppSelect
            label="Link to Savings Goal (Optional)"
            value={linkedGoalId}
            onChange={setLinkedGoalId}
            placeholder="None"
            options={plans.map((p) => ({ label: p.title, value: p.id }))}
          />
        ) : null}

        <AppInput
          label="Notes (Optional)"
          placeholder="Optional details"
          value={notes}
          onChangeText={setNotes}
        />

        <AppButton
          title="Save Reserve"
          onPress={handleSave}
          disabled={exceedsAvailable}
          fullWidth
        />
      </SheetFormContainer>
    </AppSheetHost>
  );
}

function EditReserveStep({
  allocation,
  onDone,
}: {
  allocation: ReserveAllocation;
  onDone: () => void;
}) {
  const updateReserveDetails = useFinanceStore((s) => s.updateReserveDetails);
  const [name, setName] = useState(allocation.name);
  const [purposeType, setPurposeType] = useState<ReservePurposeType>(allocation.purposeType);
  const [targetDate, setTargetDate] = useState<string | undefined>(allocation.targetDate);
  const [notes, setNotes] = useState(allocation.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const meta = getPurposeMeta(purposeType);
    const res = updateReserveDetails(allocation.id, {
      name,
      purposeType,
      targetDate,
      notes,
      icon: meta.icon,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to update reserve.');
      return;
    }
    onDone();
  };

  return (
    <SheetFormContainer>
      {error ? (
        <AppText variant="caption" tone="expense">
          {error}
        </AppText>
      ) : null}
      <AppInput label="Purpose Name" value={name} onChangeText={setName} />
      <AppSelect<ReservePurposeType>
        label="Purpose Type"
        value={purposeType}
        onChange={setPurposeType}
        options={PURPOSE_OPTIONS}
      />
      <DatePicker
        label="Target Date (Optional)"
        value={targetDate}
        allowClear
        placeholder="No target date"
        onChange={setTargetDate}
      />
      <AppInput label="Notes" value={notes} onChangeText={setNotes} />
      <AppButton title="Save Changes" onPress={handleSave} fullWidth />
    </SheetFormContainer>
  );
}

function AdjustReserveStep({
  allocation,
  onDone,
}: {
  allocation: ReserveAllocation;
  onDone: () => void;
}) {
  const wallets = useFinanceStore((s) => s.wallets);
  const adjustReserveAmount = useFinanceStore((s) => s.adjustReserveAmount);
  const wallet = wallets.find((w) => w.id === allocation.walletId);
  const maxAllowed = wallet
    ? subMoney(wallet.balance, subMoney(wallet.reservedBalance, allocation.amount))
    : allocation.amount;

  const [newAmount, setNewAmount] = useState(String(allocation.amount));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const num = Number(newAmount);
    const res = adjustReserveAmount(allocation.id, num, note);
    if (!res.ok) {
      setError(res.error ?? 'Unable to adjust reserve.');
      return;
    }
    onDone();
  };

  return (
    <SheetFormContainer>
      {error ? (
        <AppText variant="caption" tone="expense">
          {error}
        </AppText>
      ) : null}
      <AppText variant="caption" tone="muted">
        Max allowed for this allocation:{' '}
        <CurrencyText amount={maxAllowed} variant="captionMedium" />
      </AppText>
      <MoneyInput label="New Reserved Amount" value={newAmount} onChangeText={setNewAmount} />
      <AppInput label="Note (Optional)" value={note} onChangeText={setNote} placeholder="e.g. Increased buffer" />
      <AppButton title="Update Amount" onPress={handleSave} fullWidth />
    </SheetFormContainer>
  );
}

function ReleaseReserveStep({
  allocation,
  onDone,
  onFullRelease,
}: {
  allocation: ReserveAllocation;
  onDone: () => void;
  onFullRelease: () => void;
}) {
  const releaseReserve = useFinanceStore((s) => s.releaseReserve);
  const [amount, setAmount] = useState(String(allocation.amount));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsed = Number(amount || '0');
  const isFull = toCents(parsed) >= toCents(allocation.amount);

  const executeRelease = () => {
    const res = releaseReserve(allocation.id, parsed);
    if (!res.ok) {
      setError(res.error ?? 'Unable to release funds.');
      return;
    }
    if (isFull) onFullRelease();
    else onDone();
  };

  return (
    <SheetFormContainer>
      {error ? (
        <AppText variant="caption" tone="expense">
          {error}
        </AppText>
      ) : null}
      <AppText variant="caption" tone="muted">
        Releasing returns reserved funds to the wallet’s available balance without creating income.
      </AppText>
      <MoneyInput label="Amount to Release" value={amount} onChangeText={setAmount} />
      <AppButton
        title={isFull ? 'Release All Funds' : 'Release Partial Funds'}
        variant={isFull ? 'danger' : 'primary'}
        onPress={() => {
          if (isFull) setConfirmOpen(true);
          else executeRelease();
        }}
        fullWidth
      />
      <ConfirmDialog
        visible={confirmOpen}
        title="Release All Reserved Funds?"
        message={`This will release all funds from "${allocation.name}" back to available balance. History will be preserved.`}
        confirmLabel="Release All"
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          executeRelease();
        }}
      />
    </SheetFormContainer>
  );
}

function ReallocateReserveStep({
  allocation,
  onDone,
}: {
  allocation: ReserveAllocation;
  onDone: () => void;
}) {
  const reserves = useFinanceStore((s) => s.reserves);
  const reallocateReserve = useFinanceStore((s) => s.reallocateReserve);
  const sameWalletTargets = reserves.filter(
    (r) =>
      r.walletId === allocation.walletId &&
      r.status === 'active' &&
      r.id !== allocation.id
  );

  const [targetId, setTargetId] = useState<string>(
    sameWalletTargets[0]?.id ?? '__new__'
  );
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<ReservePurposeType>('custom');
  const [amount, setAmount] = useState(String(allocation.amount));
  const [error, setError] = useState<string | null>(null);

  const handleMove = () => {
    const num = Number(amount || '0');
    const res = reallocateReserve(allocation.id, {
      targetAllocationId: targetId !== '__new__' ? targetId : undefined,
      newPurposeName: targetId === '__new__' ? newName : undefined,
      newPurposeType: targetId === '__new__' ? newType : undefined,
      amount: num,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to reallocate reserve.');
      return;
    }
    onDone();
  };

  return (
    <SheetFormContainer>
      {error ? (
        <AppText variant="caption" tone="expense">
          {error}
        </AppText>
      ) : null}
      <AppSelect
        label="Destination Purpose"
        value={targetId}
        onChange={setTargetId}
        options={[
          ...sameWalletTargets.map((t) => ({ label: t.name, value: t.id })),
          { label: '+ Create New Purpose', value: '__new__' },
        ]}
      />
      {targetId === '__new__' ? (
        <>
          <AppInput
            label="New Purpose Name"
            placeholder="e.g. Travel Fund"
            value={newName}
            onChangeText={setNewName}
          />
          <AppSelect<ReservePurposeType>
            label="Purpose Type"
            value={newType}
            onChange={setNewType}
            options={PURPOSE_OPTIONS}
          />
        </>
      ) : null}
      <MoneyInput label="Amount to Reallocate" value={amount} onChangeText={setAmount} />
      <AppButton title="Reallocate Funds" onPress={handleMove} fullWidth />
    </SheetFormContainer>
  );
}

function ReserveDetailsBody({
  allocationId,
  onClose,
}: {
  allocationId: string;
  onClose: () => void;
}) {
  const { colors, radii, spacing } = useTheme();
  const sheetNav = useSheetNavigator();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const allocation = useFinanceStore((s) =>
    s.reserves.find((r) => r.id === allocationId)
  );
  const wallet = useFinanceStore((s) =>
    s.wallets.find((w) => w.id === allocation?.walletId)
  );
  const history = useFinanceStore((s) =>
    s.reserveHistory.filter((h) => h.allocationId === allocationId)
  );

  if (!allocation) return null;

  const meta = getPurposeMeta(allocation.purposeType);
  const Icon = meta.Icon;

  return (
    <View style={{ gap: spacing.md }}>
      <AppCard variant="outlined" padding="md">
        <View style={styles.detailHeader}>
          <View
            style={[
              styles.detailIconBox,
              { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
            ]}
          >
            <Icon size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
            <AppText variant="h3" numberOfLines={1}>
              {allocation.name}
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {wallet?.name ?? 'Wallet'} · {meta.label}
            </AppText>
          </View>
          <StatusBadge
            label={allocation.status.toUpperCase()}
            tone={allocation.status === 'active' ? 'brand' : 'neutral'}
          />
        </View>

        <View style={{ marginTop: spacing.md }}>
          <AppText variant="caption" tone="muted">
            Reserved Amount
          </AppText>
          <CurrencyText amount={allocation.amount} variant="h1" tone="transfer" />
        </View>

        {allocation.targetDate ? (
          <AppText variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
            Target Date: {formatDisplayDate(allocation.targetDate, dateFormat)}
          </AppText>
        ) : null}
        {allocation.notes ? (
          <AppText variant="caption" tone="subtle" style={{ marginTop: 4 }}>
            {allocation.notes}
          </AppText>
        ) : null}
      </AppCard>

      {allocation.status === 'active' ? (
        <View style={styles.actionsWrap}>
          <AppButton
            title="Edit"
            size="sm"
            variant="secondary"
            leftIcon={<Edit3 size={14} color={colors.textPrimary} />}
            onPress={() =>
              sheetNav?.push({
                id: `edit-res-${allocation.id}`,
                title: 'Edit Reserve',
                render: () => (
                  <EditReserveStep allocation={allocation} onDone={() => sheetNav.pop()} />
                ),
              })
            }
          />
          <AppButton
            title="Adjust"
            size="sm"
            variant="secondary"
            leftIcon={<SlidersHorizontal size={14} color={colors.textPrimary} />}
            onPress={() =>
              sheetNav?.push({
                id: `adj-res-${allocation.id}`,
                title: 'Adjust Amount',
                render: () => (
                  <AdjustReserveStep allocation={allocation} onDone={() => sheetNav.pop()} />
                ),
              })
            }
          />
          <AppButton
            title="Reallocate"
            size="sm"
            variant="outline"
            leftIcon={<ArrowRightLeft size={14} color={colors.textPrimary} />}
            onPress={() =>
              sheetNav?.push({
                id: `real-res-${allocation.id}`,
                title: 'Reallocate Reserve',
                render: () => (
                  <ReallocateReserveStep
                    allocation={allocation}
                    onDone={() => sheetNav.pop()}
                  />
                ),
              })
            }
          />
          <AppButton
            title="Release"
            size="sm"
            variant="danger"
            leftIcon={<Unlock size={14} color={colors.danger} />}
            onPress={() =>
              sheetNav?.push({
                id: `rel-res-${allocation.id}`,
                title: 'Release Funds',
                render: () => (
                  <ReleaseReserveStep
                    allocation={allocation}
                    onDone={() => sheetNav.pop()}
                    onFullRelease={onClose}
                  />
                ),
              })
            }
          />
        </View>
      ) : null}

      <View style={{ gap: spacing.xs }}>
        <AppText variant="captionMedium" tone="muted">
          Allocation History ({history.length})
        </AppText>
        {history.length === 0 ? (
          <AppText variant="caption" tone="subtle">
            No history recorded yet.
          </AppText>
        ) : (
          <AppCard variant="outlined" padding="none" style={{ overflow: 'hidden' }}>
            {history.slice(0, 6).map((h, idx) => (
              <View
                key={h.id}
                style={[
                  styles.histRow,
                  {
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm,
                    borderBottomWidth:
                      idx < Math.min(history.length, 6) - 1 ? StyleSheet.hairlineWidth : 0,
                    borderBottomColor: colors.divider,
                  },
                ]}
              >
                <View style={{ flex: 1, minWidth: 0, marginRight: spacing.sm }}>
                  <AppText variant="captionMedium" numberOfLines={1}>
                    {h.action.replace('_', ' ').toUpperCase()}
                  </AppText>
                  {h.note ? (
                    <AppText variant="caption" tone="muted" numberOfLines={1}>
                      {h.note}
                    </AppText>
                  ) : null}
                </View>
                <CurrencyText
                  amount={h.amountDelta}
                  showSign
                  toneBySign
                  variant="captionMedium"
                />
              </View>
            ))}
          </AppCard>
        )}
      </View>
    </View>
  );
}

export function ReserveDetailsSheet({
  allocationId,
  onClose,
}: {
  allocationId: string | null;
  onClose: () => void;
}) {
  const allocation = useFinanceStore((s) =>
    s.reserves.find((r) => r.id === allocationId)
  );

  return (
    <AppSheetHost
      visible={Boolean(allocationId && allocation)}
      onClose={onClose}
      title={allocation?.name ?? 'Reserve Details'}
      subtitle="Manage reserved funds"
    >
      {allocationId ? (
        <ReserveDetailsBody allocationId={allocationId} onClose={onClose} />
      ) : null}
    </AppSheetHost>
  );
}

const styles = StyleSheet.create({
  previewBox: {
    borderWidth: 1,
    gap: 6,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  actionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
