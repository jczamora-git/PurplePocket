import * as Haptics from 'expo-haptics';
import { Delete, Fingerprint, ShieldAlert } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppButton } from '../ui/AppButton';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';

export interface PinLockScreenProps {
  pinLength?: 4 | 6;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['bio', '0', 'back'],
];

export function PinLockScreen({
  pinLength = 4,
  onSuccess,
  onCancel,
}: PinLockScreenProps) {
  const { colors, radii, spacing } = useTheme();
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePress = (key: string) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    setErrorMsg(null);

    if (key === 'bio') {
      setErrorMsg('Biometric prompt is a UI prototype in Phase 1.');
      return;
    }
    if (key === 'back') {
      setDigits((prev) => prev.slice(0, -1));
      return;
    }
    if (digits.length >= pinLength) return;

    const next = `${digits}${key}`;
    setDigits(next);

    if (next.length === pinLength) {
      // Prototype UI feedback only (no real credential verification or storage)
      setTimeout(() => {
        if (next === '0000' || next === '000000') {
          setErrorMsg('Sample error state: try any other PIN digits.');
          setDigits('');
        } else {
          onSuccess?.();
          setDigits('');
        }
      }, 150);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <AppCard variant="tinted" padding="sm" style={{ marginBottom: spacing.xl }}>
        <View style={styles.protoBanner}>
          <ShieldAlert size={16} color={colors.primary} />
          <AppText variant="caption" tone="muted" style={{ flex: 1, marginLeft: 8 }}>
            PIN Lock UI Prototype only — does not store credentials or secure the app yet.
          </AppText>
        </View>
      </AppCard>

      <AppText variant="h1" align="center">
        Enter Passcode
      </AppText>
      <AppText variant="caption" tone="muted" align="center" style={{ marginTop: 4 }}>
        {pinLength}-digit PurplePocket PIN preview
      </AppText>

      <View style={[styles.dotsRow, { marginVertical: spacing.xxl }]}>
        {Array.from({ length: pinLength }).map((_, idx) => {
          const filled = idx < digits.length;
          return (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  borderRadius: radii.pill,
                  backgroundColor: filled ? colors.primary : 'transparent',
                  borderColor: errorMsg
                    ? colors.expense
                    : filled
                    ? colors.primary
                    : colors.border,
                },
              ]}
            />
          );
        })}
      </View>

      {errorMsg ? (
        <AppText
          variant="caption"
          tone="expense"
          align="center"
          style={{ marginBottom: spacing.md }}
        >
          {errorMsg}
        </AppText>
      ) : (
        <View style={{ height: 22, marginBottom: spacing.md }} />
      )}

      <View style={[styles.padWrap, { gap: spacing.sm }]}>
        {KEYS.map((row, rIdx) => (
          <View key={rIdx} style={[styles.keyRow, { gap: spacing.sm }]}>
            {row.map((key) => {
              const isBack = key === 'back';
              const isBio = key === 'bio';
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isBack ? 'Delete digit' : isBio ? 'Biometric unlock' : `Digit ${key}`
                  }
                  onPress={() => handlePress(key)}
                  style={({ pressed }) => [
                    styles.keyBtn,
                    {
                      borderRadius: radii.pill,
                      backgroundColor: pressed
                        ? colors.primarySoft
                        : colors.surfaceSubtle,
                    },
                  ]}
                >
                  {isBack ? (
                    <Delete size={22} color={colors.textPrimary} />
                  ) : isBio ? (
                    <Fingerprint size={22} color={colors.primary} />
                  ) : (
                    <AppText variant="h1">{key}</AppText>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {onCancel ? (
        <AppButton
          title="Close Preview"
          variant="ghost"
          onPress={onCancel}
          style={{ marginTop: spacing.xl }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  protoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  dot: {
    width: 16,
    height: 16,
    borderWidth: 2,
  },
  padWrap: {
    maxWidth: 290,
    width: '100%',
    alignSelf: 'center',
  },
  keyRow: {
    flexDirection: 'row',
  },
  keyBtn: {
    flex: 1,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
