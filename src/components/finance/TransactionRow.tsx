import { ArrowDownLeft, ArrowUpRight, Repeat } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { Transaction } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface TransactionRowProps {
  transaction: Transaction;
  onPress?: () => void;
  showDivider?: boolean;
  cardStyle?: boolean;
}

export function TransactionRow({
  transaction,
  onPress,
  showDivider = true,
  cardStyle = false,
}: TransactionRowProps) {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const isIncome = transaction.type === 'income';
  const isTransfer = transaction.type === 'transfer';

  const color = isIncome
    ? colors.income
    : isTransfer
    ? colors.transfer
    : colors.expense;
  const bg = isIncome
    ? colors.incomeSoft
    : isTransfer
    ? colors.transferSoft
    : colors.expenseSoft;
  const Icon = isIncome ? ArrowDownLeft : isTransfer ? Repeat : ArrowUpRight;

  const signedAmount = isTransfer
    ? transaction.amount
    : isIncome
    ? transaction.amount
    : -transaction.amount;

  const categoryLine = transaction.subcategoryName
    ? `${transaction.categoryName} / ${transaction.subcategoryName}`
    : transaction.categoryName;

  const walletDateLine = `${transaction.walletName}${
    transaction.toWalletName ? ` → ${transaction.toWalletName}` : ''
  } · ${formatDisplayDate(transaction.date, dateFormat)}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${transaction.title}, ${transaction.amount}`}
      style={({ pressed }) => [
        styles.row,
        {
          paddingVertical: spacing.sm + 2,
          paddingHorizontal: cardStyle ? spacing.md : spacing.md,
          backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
          borderRadius: cardStyle ? radii.md : 0,
          borderWidth: cardStyle ? 1 : 0,
          borderColor: cardStyle ? colors.borderSubtle : 'transparent',
          borderBottomWidth: !cardStyle && showDivider ? StyleSheet.hairlineWidth : cardStyle ? 1 : 0,
          borderBottomColor: cardStyle ? colors.borderSubtle : colors.divider,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: bg, borderRadius: radii.pill }]}>
        <Icon size={16} color={color} />
      </View>

      <View style={[styles.middle, { marginHorizontal: spacing.md }]}>
        <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
          {transaction.title}
        </AppText>
        <AppText
          variant="caption"
          tone="muted"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ marginTop: 1 }}
        >
          {categoryLine}
        </AppText>
        <AppText
          variant="caption"
          tone="subtle"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ marginTop: 1 }}
        >
          {walletDateLine}
        </AppText>
      </View>

      <View style={styles.amountCol}>
        <CurrencyText
          amount={signedAmount}
          showSign={!isTransfer}
          tone={isIncome ? 'income' : isTransfer ? 'transfer' : 'expense'}
          variant="bodySemiBold"
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 58,
  },
  iconBox: {
    width: 36,
    height: 36,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    flex: 1,
    minWidth: 0,
  },
  amountCol: {
    flexShrink: 0,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
