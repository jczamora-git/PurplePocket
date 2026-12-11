import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { Wallet } from '../../types/finance';
import { subMoney } from '../../utils/money';
import { getWalletAppearance } from '../../utils/walletAppearance';
import { AppText } from '../ui/AppText';
import { StatusBadge } from '../ui/StatusBadge';
import { CurrencyText } from './CurrencyText';

export interface AccountRowProps {
  wallet: Wallet;
  onPress?: () => void;
  showDivider?: boolean;
  showAvailability?: boolean;
}

export function AccountRow({
  wallet,
  onPress,
  showDivider = false,
  showAvailability = false,
}: AccountRowProps) {
  const { colors, radii, spacing } = useTheme();
  const { color: wColor, softBg, Icon } = getWalletAppearance(wallet);
  const available = Math.max(0, subMoney(wallet.balance, wallet.reservedBalance));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${wallet.name} account`}
      style={({ pressed }) => [
        styles.row,
        {
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm + 3,
          backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
          borderBottomWidth: showDivider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: colors.divider,
          opacity: wallet.archived ? 0.72 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          { backgroundColor: softBg, borderRadius: radii.pill },
        ]}
      >
        <Icon size={16} color={wColor} />
      </View>

      <View style={[styles.middle, { marginHorizontal: spacing.md }]}>
        <View style={styles.titleLine}>
          <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail" style={{ flexShrink: 1 }}>
            {wallet.name}
          </AppText>
          {wallet.archived ? (
            <StatusBadge label="Archived" tone="neutral" style={{ marginLeft: 6 }} />
          ) : null}
        </View>
        <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
          {wallet.institution ?? wallet.type.toUpperCase()}
        </AppText>
        {showAvailability && wallet.reservedBalance > 0 ? (
          <View style={styles.availRow}>
            <AppText variant="caption" tone="subtle">
              Avail{' '}
            </AppText>
            <CurrencyText amount={available} compact tone="income" variant="captionMedium" />
            <AppText variant="caption" tone="subtle">
              {' · '}Reserved{' '}
            </AppText>
            <CurrencyText
              amount={wallet.reservedBalance}
              compact
              tone="transfer"
              variant="captionMedium"
            />
          </View>
        ) : null}
      </View>

      <View style={styles.amountCol}>
        <CurrencyText amount={wallet.balance} variant="bodySemiBold" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  middle: {
    flex: 1,
    minWidth: 0,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  availRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    flexWrap: 'wrap',
  },
  amountCol: {
    flexShrink: 0,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
