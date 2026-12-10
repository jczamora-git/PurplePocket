import * as Haptics from 'expo-haptics';
import { Delete } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { getCurrencySymbol } from '../../utils/format';
import { AppButton } from '../ui/AppButton';
import { AppText } from '../ui/AppText';

export function parseAmountToCentavos(value: string): number {
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) return 0;
  return Math.round(num * 100);
}

export function formatCentavosToString(centavos: number): string {
  if (centavos <= 0) return '';
  return (centavos / 100).toFixed(2).replace(/\.00$/, '');
}

export interface MoneyKeypadProps {
  value: string;
  onChange: (next: string) => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  quickAmounts?: number[];
  showQuickAmounts?: boolean;
}

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
];

export function MoneyKeypad({
  value,
  onChange,
  onConfirm,
  confirmLabel = 'Done',
  quickAmounts = [100, 500, 1000, 5000],
  showQuickAmounts = true,
}: MoneyKeypadProps) {
  const { colors, radii, spacing } = useTheme();
  const currency = usePreferencesStore((s) => s.currency);
  const symbol = getCurrencySymbol(currency);

  const tapFeedback = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  const handleKeyPress = (key: string) => {
    tapFeedback();

    if (key === 'back') {
      onChange(value.slice(0, -1));
      return;
    }

    if (key === '.') {
      if (value.includes('.')) return;
      onChange(value.length === 0 ? '0.' : `${value}.`);
      return;
    }

    const parts = value.split('.');
    if (parts[1] && parts[1].length >= 2) {
      return; // Max 2 decimal places
    }
    if (value === '0' && key === '0') return;
    if (value === '0' && key !== '.') {
      onChange(key);
      return;
    }
    if (value.length >= 10) return;
    onChange(`${value}${key}`);
  };

  const handleClear = () => {
    tapFeedback();
    onChange('');
  };

  const handleQuickAdd = (delta: number) => {
    tapFeedback();
    const currentCentavos = parseAmountToCentavos(value);
    const nextCentavos = currentCentavos + Math.round(delta * 100);
    onChange(formatCentavosToString(nextCentavos));
  };

  const displayAmount = value.length > 0 ? value : '0.00';

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={[
          styles.displayBox,
          {
            backgroundColor: colors.surfaceSubtle,
            borderRadius: radii.lg,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.lg,
            borderColor: colors.borderSubtle,
            borderWidth: 1,
          },
        ]}
      >
        <AppText variant="caption" tone="muted">
          Amount
        </AppText>
        <View style={styles.amountRow}>
          <AppText variant="h2" tone="muted" style={{ marginRight: 4 }}>
            {symbol}
          </AppText>
          <AppText
            variant="display"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.65}
            style={{ fontVariant: ['tabular-nums'], flexShrink: 1 }}
          >
            {displayAmount}
          </AppText>
        </View>
      </View>

      {showQuickAmounts ? (
        <View style={styles.quickRow}>
          {quickAmounts.map((amt) => (
            <Pressable
              key={amt}
              accessibilityRole="button"
              accessibilityLabel={`Add ${symbol}${amt}`}
              onPress={() => handleQuickAdd(amt)}
              style={({ pressed }) => [
                styles.quickChip,
                {
                  borderRadius: radii.pill,
                  backgroundColor: pressed ? colors.primarySoft : colors.surfaceSubtle,
                  borderColor: colors.borderSubtle,
                  borderWidth: 1,
                },
              ]}
            >
              <AppText variant="captionMedium" tone="primary">
                +{symbol}
                {amt.toLocaleString()}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={{ gap: spacing.xs + 2 }}>
        {KEYS.map((row, rIdx) => (
          <View key={rIdx} style={[styles.keyRow, { gap: spacing.xs + 2 }]}>
            {row.map((key) => {
              const isBack = key === 'back';
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={isBack ? 'Backspace (long press to clear)' : key}
                  onPress={() => handleKeyPress(key)}
                  onLongPress={isBack ? handleClear : undefined}
                  style={({ pressed }) => [
                    styles.keyBtn,
                    {
                      borderRadius: radii.md,
                      backgroundColor: pressed ? colors.primarySoft : colors.surfaceSubtle,
                    },
                  ]}
                >
                  {isBack ? (
                    <Delete size={20} color={colors.textPrimary} />
                  ) : (
                    <AppText variant="h2">{key}</AppText>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {onConfirm ? (
        <AppButton title={confirmLabel} onPress={onConfirm} fullWidth />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  displayBox: {
    alignItems: 'center',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyRow: {
    flexDirection: 'row',
  },
  keyBtn: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
