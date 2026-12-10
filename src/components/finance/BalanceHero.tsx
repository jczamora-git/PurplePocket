import { LinearGradient } from 'expo-linear-gradient';
import { Lock } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface BalanceHeroProps {
  totalBalance: number;
  availableBalance: number;
  reservedBalance: number;
  label?: string;
}

export function BalanceHero({
  totalBalance,
  availableBalance,
  reservedBalance,
  label = 'Total Balance',
}: BalanceHeroProps) {
  const { colors, radii, shadows, spacing, isDark } = useTheme();

  return (
    <LinearGradient
      colors={[
        colors.gradientFeaturedStart,
        colors.gradientFeaturedMid,
        colors.gradientFeaturedEnd,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.hero,
        isDark ? shadows.none : shadows.card,
        {
          borderRadius: radii.xl,
          padding: spacing.xl,
        },
      ]}
    >
      {/* Subtle abstract geometric decoration */}
      <View pointerEvents="none" style={styles.decorOrbLarge} />
      <View pointerEvents="none" style={styles.decorOrbSmall} />
      <View pointerEvents="none" style={styles.decorTile} />

      <AppText variant="captionMedium" style={styles.label}>
        {label}
      </AppText>

      <CurrencyText
        amount={totalBalance}
        variant="display"
        style={styles.totalAmount}
      />

      <View
        style={[
          styles.splitRow,
          {
            marginTop: spacing.lg,
            paddingTop: spacing.md,
          },
        ]}
      >
        <View style={styles.splitCol}>
          <AppText variant="caption" style={styles.subLabel}>
            Available
          </AppText>
          <CurrencyText
            amount={availableBalance}
            variant="bodySemiBold"
            style={styles.subAmount}
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.splitCol}>
          <View style={styles.reservedLabel}>
            <Lock size={11} color="rgba(244, 242, 255, 0.78)" />
            <AppText variant="caption" style={[styles.subLabel, { marginLeft: 4 }]}>
              Reserved
            </AppText>
          </View>
          <CurrencyText
            amount={reservedBalance}
            variant="bodySemiBold"
            style={styles.subAmount}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    overflow: 'hidden',
    position: 'relative',
  },
  decorOrbLarge: {
    position: 'absolute',
    right: -28,
    top: -32,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  decorOrbSmall: {
    position: 'absolute',
    right: 26,
    bottom: -24,
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(174, 226, 255, 0.12)',
  },
  decorTile: {
    position: 'absolute',
    right: 22,
    top: 22,
    width: 54,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  label: {
    color: 'rgba(244, 242, 255, 0.85)',
  },
  totalAmount: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.7,
    marginTop: 4,
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.22)',
  },
  splitCol: {
    flex: 1,
    minWidth: 0,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    marginHorizontal: 14,
  },
  reservedLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subLabel: {
    color: 'rgba(244, 242, 255, 0.78)',
  },
  subAmount: {
    color: '#FFFFFF',
    marginTop: 2,
  },
});
