import { Landmark, Smartphone, Vault, Wallet as WalletIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Wallet } from '../../types/finance';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface WalletCardProps {
  wallet: Wallet;
  onPress?: () => void;
  compact?: boolean;
  style?: ViewStyle;
}

export function WalletCard({ wallet, onPress, compact = false, style }: WalletCardProps) {
  const { colors, radii, spacing } = useTheme();
  const available = Math.max(0, wallet.balance - wallet.reservedBalance);

  const Icon =
    wallet.type === 'bank'
      ? Landmark
      : wallet.type === 'ewallet'
      ? Smartphone
      : wallet.type === 'savings'
      ? Vault
      : WalletIcon;

  return (
    <AppCard
      variant="outlined"
      padding="md"
      onPress={onPress}
      style={[
        styles.card,
        {
          minHeight: compact ? 116 : 132,
          borderColor: colors.borderSubtle,
          overflow: 'hidden',
        },
        style,
      ]}
      accessibilityLabel={`${wallet.name} wallet`}
    >
      <View>
        <View
          style={[
            styles.accentBar,
            { backgroundColor: wallet.accentColor || colors.primary },
          ]}
        />
        <View style={styles.header}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: colors.surfaceSubtle,
                borderRadius: radii.pill,
              },
            ]}
          >
            <Icon size={16} color={colors.textPrimary} />
          </View>
          <View style={styles.titleWrap}>
            <AppText variant="bodySemiBold" numberOfLines={1} ellipsizeMode="tail">
              {wallet.name}
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1} ellipsizeMode="tail">
              {wallet.institution ?? wallet.type.toUpperCase()}
            </AppText>
          </View>
        </View>
      </View>

      <View style={{ marginTop: spacing.md }}>
        <CurrencyText
          amount={wallet.balance}
          variant={compact ? 'h3' : 'h2'}
        />

        {!compact && wallet.reservedBalance > 0 ? (
          <View style={[styles.subRow, { marginTop: 2 }]}>
            <AppText variant="caption" tone="muted">
              Avail:{' '}
            </AppText>
            <CurrencyText
              amount={available}
              variant="captionMedium"
              tone="income"
              style={{ flexShrink: 1 }}
            />
          </View>
        ) : null}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexShrink: 0,
    justifyContent: 'space-between',
  },
  accentBar: {
    height: 3,
    borderRadius: 99,
    width: 24,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 32,
    height: 32,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
