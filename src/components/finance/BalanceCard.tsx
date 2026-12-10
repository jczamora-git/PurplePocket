import { Eye, EyeOff, Lock, Sparkles } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';
import { CurrencyText } from './CurrencyText';

export interface BalanceCardProps {
  totalBalance: number;
  availableBalance: number;
  reservedBalance: number;
  periodLabel?: string;
}

export function BalanceCard({
  totalBalance,
  availableBalance,
  reservedBalance,
  periodLabel = 'Total Net Balance',
}: BalanceCardProps) {
  const { colors, radii, spacing } = useTheme();
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const toggleHideBalances = usePreferencesStore((s) => s.toggleHideBalances);

  return (
    <AppCard variant="tinted" padding="lg">
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <Sparkles size={14} color={colors.primary} />
          <AppText variant="captionMedium" tone="muted" style={{ marginLeft: 6 }}>
            {periodLabel}
          </AppText>
        </View>
        <IconButton
          accessibilityLabel={hideBalances ? 'Show balances' : 'Hide balances'}
          size="sm"
          variant="surface"
          onPress={toggleHideBalances}
          icon={
            hideBalances ? (
              <EyeOff size={16} color={colors.textMuted} />
            ) : (
              <Eye size={16} color={colors.textMuted} />
            )
          }
        />
      </View>

      <CurrencyText
        amount={totalBalance}
        variant="display"
        style={{ marginTop: spacing.xs }}
      />

      <View
        style={[
          styles.splitRow,
          {
            marginTop: spacing.lg,
            paddingTop: spacing.md,
            borderTopColor: colors.border,
          },
        ]}
      >
        <View style={styles.splitCol}>
          <AppText variant="caption" tone="muted">
            Available
          </AppText>
          <CurrencyText amount={availableBalance} variant="h3" tone="income" style={{ marginTop: 2 }} />
        </View>
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.border, marginHorizontal: spacing.md },
          ]}
        />
        <View style={styles.splitCol}>
          <View style={styles.reservedLabel}>
            <Lock size={11} color={colors.textMuted} />
            <AppText variant="caption" tone="muted" style={{ marginLeft: 4 }}>
              Reserved
            </AppText>
          </View>
          <CurrencyText
            amount={reservedBalance}
            variant="h3"
            tone="transfer"
            style={{ marginTop: 2, borderRadius: radii.xs }}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  splitCol: {
    flex: 1,
  },
  divider: {
    width: 1,
    height: 32,
  },
  reservedLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
