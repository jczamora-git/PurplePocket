import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Repeat,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { Transaction } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface TransactionCardProps {
  transaction: Transaction;
  onPress?: () => void;
}

export function TransactionCard({ transaction, onPress }: TransactionCardProps) {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const isIncome = transaction.type === 'income';
  const isTransfer = transaction.type === 'transfer';

  const typeMeta = isIncome
    ? {
        icon: ArrowDownLeft,
        color: colors.income,
        bg: colors.incomeSoft,
        sign: 1,
        tone: 'income' as const,
      }
    : isTransfer
    ? {
        icon: Repeat,
        color: colors.transfer,
        bg: colors.transferSoft,
        sign: 0,
        tone: 'transfer' as const,
      }
    : {
        icon: ArrowUpRight,
        color: colors.expense,
        bg: colors.expenseSoft,
        sign: -1,
        tone: 'expense' as const,
      };

  const Icon = typeMeta.icon;
  const displayAmount =
    typeMeta.sign === 0 ? transaction.amount : typeMeta.sign * transaction.amount;

  return (
    <AppCard
      variant="outlined"
      padding="md"
      onPress={onPress}
      accessibilityLabel={`${transaction.title}, ${transaction.categoryName}`}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: typeMeta.bg, borderRadius: radii.pill },
          ]}
        >
          <Icon size={17} color={typeMeta.color} />
        </View>
        <View style={[styles.middleCol, { marginHorizontal: spacing.md }]}>
          <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
            {transaction.title}
          </AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail" style={{ marginTop: 1 }}>
            {transaction.categoryName}
            {transaction.subcategoryName ? ` / ${transaction.subcategoryName}` : ''}
          </AppText>
          <AppText variant="caption" tone="subtle" numberOfLines={1} ellipsizeMode="tail" style={{ marginTop: 1 }}>
            {transaction.walletName}
            {transaction.toWalletName ? ` → ${transaction.toWalletName}` : ''} ·{' '}
            {formatDisplayDate(transaction.date, dateFormat)}
          </AppText>
        </View>
        <View style={styles.amountCol}>
          <CurrencyText
            amount={displayAmount}
            showSign={typeMeta.sign !== 0}
            tone={typeMeta.tone}
            variant="bodySemiBold"
          />
        </View>
      </View>

      {transaction.description ? (
        <AppText
          variant="caption"
          tone="muted"
          style={{ marginTop: spacing.sm }}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {transaction.description}
        </AppText>
      ) : null}

      {transaction.hasReceipt ? (
        <View style={[styles.footerRow, { marginTop: spacing.sm }]}>
          <View
            style={[
              styles.receiptBadge,
              {
                backgroundColor: colors.accentSoft,
                borderRadius: radii.pill,
                paddingHorizontal: spacing.sm,
                paddingVertical: 3,
              },
            ]}
          >
            <Receipt size={12} color={colors.transfer} />
            <AppText variant="caption" tone="transfer" style={{ marginLeft: 4 }}>
              {transaction.receiptLabel ?? 'Receipt'}
            </AppText>
          </View>
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: {
    width: 36,
    height: 36,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleCol: {
    flex: 1,
    minWidth: 0,
  },
  amountCol: {
    flexShrink: 0,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
