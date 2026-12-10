import {
  Archive,
  ArchiveRestore,
  Edit3,
  Scale,
  Trash2,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CurrencyText, TransactionRow } from '../../components/finance';
import {
  AppSheetHost,
  SheetActionFooter,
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
  MoneyInput,
  StatusBadge,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { useTheme } from '../../theme';
import { Wallet, WalletType } from '../../types/finance';

const WALLET_TYPE_OPTIONS: { label: string; value: WalletType }[] = [
  { label: 'Cash', value: 'cash' },
  { label: 'E-Wallet', value: 'ewallet' },
  { label: 'Bank', value: 'bank' },
  { label: 'Savings', value: 'savings' },
  { label: 'Other', value: 'other' },
];

const ACCENT_CHOICES = ['#9FA1FF', '#AEE2FF', '#D9F9DF', '#B5BAFF', '#F27A90'];
const ICON_CHOICES = ['wallet', 'landmark', 'smartphone', 'vault', 'coins'];

export function CreateWalletSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { colors, radii, spacing } = useTheme();
  const createWallet = useFinanceStore((s) => s.createWallet);

  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('bank');
  const [institution, setInstitution] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [accentColor, setAccentColor] = useState('#9FA1FF');
  const [icon, setIcon] = useState('wallet');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName('');
      setType('bank');
      setInstitution('');
      setOpeningBalance('0');
      setAccentColor('#9FA1FF');
      setIcon('wallet');
      setDescription('');
      setError(null);
    }
  }, [visible]);

  const handleSave = () => {
    const res = createWallet({
      name,
      type,
      openingBalance: Number(openingBalance || '0'),
      currency: 'PHP',
      accentColor,
      icon,
      institution,
      description,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to create wallet');
      return;
    }
    onClose();
  };

  return (
    <AppSheetHost
      visible={visible}
      onClose={onClose}
      title="New Wallet"
      subtitle="Saved locally on this device"
    >
      <SheetFormContainer>
        {error ? (
          <AppText variant="caption" tone="expense">
            {error}
          </AppText>
        ) : null}
        <AppInput
          label="Wallet Name"
          placeholder="e.g. BPI Checking"
          value={name}
          onChangeText={setName}
        />
        <AppSelect<WalletType>
          label="Wallet Type"
          value={type}
          onChange={setType}
          options={WALLET_TYPE_OPTIONS}
        />
        <AppInput
          label="Institution / Provider (Optional)"
          placeholder="e.g. BPI, GCash, Maya"
          value={institution}
          onChangeText={setInstitution}
        />
        <MoneyInput
          label="Opening Balance (PHP)"
          value={openingBalance}
          onChangeText={setOpeningBalance}
        />
        <AppInput
          label="Description (Optional)"
          placeholder="Purpose or notes..."
          value={description}
          onChangeText={setDescription}
        />

        <View style={{ gap: spacing.xs }}>
          <AppText variant="captionMedium" tone="muted">
            Accent Color
          </AppText>
          <View style={styles.colorRow}>
            {ACCENT_CHOICES.map((c) => (
              <Pressable
                key={c}
                onPress={() => setAccentColor(c)}
                style={[
                  styles.colorDot,
                  {
                    backgroundColor: c,
                    borderColor: accentColor === c ? colors.textPrimary : 'transparent',
                    borderWidth: accentColor === c ? 2.5 : 0,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.xs }}>
          <AppText variant="captionMedium" tone="muted">
            Icon Style
          </AppText>
          <View style={styles.iconRow}>
            {ICON_CHOICES.map((ic) => (
              <Pressable
                key={ic}
                onPress={() => setIcon(ic)}
                style={[
                  styles.iconChip,
                  {
                    borderRadius: radii.pill,
                    backgroundColor: icon === ic ? colors.primarySoft : colors.surfaceSubtle,
                    borderColor: icon === ic ? colors.primary : colors.borderSubtle,
                  },
                ]}
              >
                <AppText variant="captionMedium" tone={icon === ic ? 'brand' : 'muted'}>
                  {ic}
                </AppText>
              </Pressable>
            ))}
          </View>
        </View>

        <AppButton title="Create Wallet" onPress={handleSave} fullWidth />
      </SheetFormContainer>
    </AppSheetHost>
  );
}

function EditWalletStep({
  wallet,
  onDone,
}: {
  wallet: Wallet;
  onDone: () => void;
}) {
  const { colors, spacing } = useTheme();
  const updateWallet = useFinanceStore((s) => s.updateWallet);

  const [name, setName] = useState(wallet.name);
  const [type, setType] = useState<WalletType>(wallet.type);
  const [institution, setInstitution] = useState(wallet.institution ?? '');
  const [description, setDescription] = useState(wallet.description ?? '');
  const [accentColor, setAccentColor] = useState(wallet.accentColor);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const res = updateWallet(wallet.id, {
      name,
      type,
      institution,
      description,
      accentColor,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to update wallet');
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
      <AppInput label="Wallet Name" value={name} onChangeText={setName} />
      <AppSelect<WalletType>
        label="Wallet Type"
        value={type}
        onChange={setType}
        options={WALLET_TYPE_OPTIONS}
      />
      <AppInput
        label="Institution / Provider"
        value={institution}
        onChangeText={setInstitution}
      />
      <AppInput
        label="Description"
        value={description}
        onChangeText={setDescription}
      />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="captionMedium" tone="muted">
          Accent Color
        </AppText>
        <View style={styles.colorRow}>
          {ACCENT_CHOICES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setAccentColor(c)}
              style={[
                styles.colorDot,
                {
                  backgroundColor: c,
                  borderColor: accentColor === c ? colors.textPrimary : 'transparent',
                  borderWidth: accentColor === c ? 2.5 : 0,
                },
              ]}
            />
          ))}
        </View>
      </View>
      <AppButton title="Save Changes" onPress={handleSave} fullWidth />
    </SheetFormContainer>
  );
}

function AdjustBalanceStep({
  wallet,
  onDone,
}: {
  wallet: Wallet;
  onDone: () => void;
}) {
  const adjustWalletBalance = useFinanceStore((s) => s.adjustWalletBalance);
  const [targetBalance, setTargetBalance] = useState(String(wallet.balance));
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleApply = () => {
    const res = adjustWalletBalance(
      wallet.id,
      Number(targetBalance || '0'),
      reason
    );
    if (!res.ok) {
      setError(res.error ?? 'Invalid balance');
      return;
    }
    onDone();
  };

  return (
    <SheetFormContainer>
      <AppText variant="caption" tone="muted">
        Explicit balance reconciliation records an adjustment entry without treating it as income or expense.
      </AppText>
      {error ? (
        <AppText variant="caption" tone="expense">
          {error}
        </AppText>
      ) : null}
      <MoneyInput
        label="Reconciled Balance"
        value={targetBalance}
        onChangeText={setTargetBalance}
      />
      <AppInput
        label="Reason / Note"
        placeholder="e.g. Bank statement reconciliation"
        value={reason}
        onChangeText={setReason}
      />
      <AppButton title="Apply Adjustment" onPress={handleApply} fullWidth />
    </SheetFormContainer>
  );
}

function WalletDetailsContent({
  wallet,
  onCloseSheet,
}: {
  wallet: Wallet;
  onCloseSheet: () => void;
}) {
  const { colors, spacing } = useTheme();
  const sheetNav = useSheetNavigator();
  const transactions = useFinanceStore((s) => s.transactions);
  const adjustments = useFinanceStore((s) => s.walletAdjustments);
  const toggleArchiveWallet = useFinanceStore((s) => s.toggleArchiveWallet);
  const deleteWallet = useFinanceStore((s) => s.deleteWallet);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const linkedTx = transactions.filter(
    (t) => t.walletId === wallet.id || t.toWalletId === wallet.id
  );
  const linkedAdj = adjustments.filter((a) => a.walletId === wallet.id);
  const available = Math.max(0, wallet.balance - wallet.reservedBalance);

  return (
    <View style={{ gap: spacing.md }}>
      <AppCard variant="tinted" padding="md">
        <View style={styles.rowBetween}>
          <View>
            <AppText variant="caption" tone="muted">
              Current Balance
            </AppText>
            <CurrencyText amount={wallet.balance} variant="h1" style={{ marginTop: 2 }} />
          </View>
          <StatusBadge
            label={wallet.archived ? 'ARCHIVED' : wallet.type.toUpperCase()}
            tone={wallet.archived ? 'warning' : 'brand'}
          />
        </View>
        <View style={[styles.rowBetween, { marginTop: spacing.md }]}>
          <View>
            <AppText variant="caption" tone="muted">
              Available
            </AppText>
            <CurrencyText amount={available} tone="income" variant="bodySemiBold" />
          </View>
          <View>
            <AppText variant="caption" tone="muted">
              Reserved
            </AppText>
            <CurrencyText amount={wallet.reservedBalance} tone="transfer" variant="bodySemiBold" />
          </View>
          <View>
            <AppText variant="caption" tone="muted">
              Opening
            </AppText>
            <CurrencyText amount={wallet.openingBalance} variant="bodySemiBold" />
          </View>
        </View>
      </AppCard>

      {wallet.description ? (
        <AppText variant="caption" tone="muted">
          {wallet.description}
        </AppText>
      ) : null}

      {actionError ? (
        <AppText variant="caption" tone="expense">
          {actionError}
        </AppText>
      ) : null}

      <View style={styles.actionsWrap}>
        <AppButton
          title="Edit"
          size="sm"
          variant="secondary"
          leftIcon={<Edit3 size={14} color={colors.textPrimary} />}
          onPress={() =>
            sheetNav?.push({
              id: `edit-wallet-${wallet.id}`,
              title: 'Edit Wallet',
              subtitle: wallet.name,
              render: () => (
                <EditWalletStep wallet={wallet} onDone={() => sheetNav.pop()} />
              ),
            })
          }
        />
        <AppButton
          title="Adjust"
          size="sm"
          variant="secondary"
          leftIcon={<Scale size={14} color={colors.textPrimary} />}
          onPress={() =>
            sheetNav?.push({
              id: `adj-wallet-${wallet.id}`,
              title: 'Adjust Balance',
              subtitle: wallet.name,
              render: () => (
                <AdjustBalanceStep wallet={wallet} onDone={() => sheetNav.pop()} />
              ),
            })
          }
        />
        <AppButton
          title={wallet.archived ? 'Unarchive' : 'Archive'}
          size="sm"
          variant="outline"
          leftIcon={
            wallet.archived ? (
              <ArchiveRestore size={14} color={colors.textPrimary} />
            ) : (
              <Archive size={14} color={colors.textPrimary} />
            )
          }
          onPress={() => {
            toggleArchiveWallet(wallet.id);
            setActionError(null);
          }}
        />
        <AppButton
          title="Delete"
          size="sm"
          variant="danger"
          leftIcon={<Trash2 size={14} color={colors.danger} />}
          onPress={() => setDeleteConfirmOpen(true)}
        />
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="captionMedium" tone="muted">
          Linked History ({linkedTx.length} transactions · {linkedAdj.length} adjustments)
        </AppText>
        {linkedTx.length === 0 ? (
          <AppText variant="caption" tone="subtle">
            No transactions linked to this wallet yet. Unused wallets can be permanently deleted.
          </AppText>
        ) : (
          <AppCard variant="outlined" padding="none" style={{ overflow: 'hidden' }}>
            {linkedTx.slice(0, 5).map((tx, idx) => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                showDivider={idx < Math.min(linkedTx.length, 5) - 1}
              />
            ))}
          </AppCard>
        )}
      </View>

      <SheetActionFooter>
        <AppButton title="Close" variant="ghost" onPress={onCloseSheet} fullWidth />
      </SheetActionFooter>

      <ConfirmDialog
        visible={deleteConfirmOpen}
        title="Delete Wallet?"
        message={`Permanently delete "${wallet.name}"? Wallets with linked transactions cannot be deleted and should be archived instead.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          setDeleteConfirmOpen(false);
          const res = deleteWallet(wallet.id);
          if (!res.ok) {
            setActionError(res.error ?? 'Cannot delete wallet.');
            return;
          }
          onCloseSheet();
        }}
      />
    </View>
  );
}

export function WalletDetailsSheet({
  walletId,
  onClose,
}: {
  walletId: string | null;
  onClose: () => void;
}) {
  const wallet = useFinanceStore((s) => s.wallets.find((w) => w.id === walletId));

  return (
    <AppSheetHost
      visible={Boolean(wallet)}
      onClose={onClose}
      title={wallet?.name ?? 'Wallet'}
      subtitle={wallet?.institution ?? wallet?.type.toUpperCase()}
    >
      {wallet ? (
        <WalletDetailsContent wallet={wallet} onCloseSheet={onClose} />
      ) : null}
    </AppSheetHost>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 99,
  },
  iconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  actionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
