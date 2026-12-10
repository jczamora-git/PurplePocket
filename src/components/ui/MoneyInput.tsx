import React, { useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { getCurrencySymbol } from '../../utils/format';
import { MoneyKeypad } from '../finance/MoneyKeypad';
import { useSheetNavigator } from '../sheet/SheetContext';
import { AppSheet } from './AppSheet';
import { AppText } from './AppText';

export interface MoneyInputProps {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  placeholder?: string;
  containerStyle?: ViewStyle;
}

function KeypadStepContent({
  initialValue,
  onApply,
}: {
  initialValue: string;
  onApply: (val: string) => void;
}) {
  const [draft, setDraft] = useState(initialValue);

  return (
    <MoneyKeypad
      value={draft}
      onChange={setDraft}
      onConfirm={() => onApply(draft)}
      confirmLabel="Use Amount"
    />
  );
}

export function MoneyInput({
  label = 'Amount',
  value,
  onChangeText,
  error,
  placeholder = '0.00',
  containerStyle,
}: MoneyInputProps) {
  const [standaloneOpen, setStandaloneOpen] = useState(false);
  const sheetNav = useSheetNavigator();
  const currency = usePreferencesStore((s) => s.currency);
  const { colors, radii, sizes, spacing } = useTheme();
  const symbol = getCurrencySymbol(currency);

  const handleOpen = () => {
    if (sheetNav) {
      sheetNav.push({
        id: `keypad-${label}`,
        title: label,
        subtitle: 'Enter amount',
        scrollable: false,
        render: () => (
          <KeypadStepContent
            initialValue={value}
            onApply={(next) => {
              onChangeText(next);
              sheetNav.pop();
            }}
          />
        ),
      });
      return;
    }
    setStandaloneOpen(true);
  };

  return (
    <View style={containerStyle}>
      {label ? (
        <AppText variant="captionMedium" tone="muted" style={{ marginBottom: spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value || placeholder}`}
        onPress={handleOpen}
        style={({ pressed }) => [
          styles.trigger,
          {
            minHeight: sizes.inputHeight,
            borderRadius: radii.md,
            backgroundColor: colors.inputBg,
            borderColor: error ? colors.danger : colors.border,
            borderWidth: 1,
            paddingHorizontal: spacing.md,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <AppText variant="h3" tone="muted" style={{ marginRight: spacing.sm }}>
          {symbol}
        </AppText>
        <AppText
          variant="h3"
          tone={value ? 'primary' : 'subtle'}
          style={{ fontVariant: ['tabular-nums'], flex: 1 }}
        >
          {value || placeholder}
        </AppText>
        <AppText variant="caption" tone="brand">
          Keypad
        </AppText>
      </Pressable>

      {error ? (
        <AppText variant="caption" tone="expense" style={{ marginTop: spacing.xs }}>
          {error}
        </AppText>
      ) : null}

      {!sheetNav ? (
        <AppSheet
          visible={standaloneOpen}
          onClose={() => setStandaloneOpen(false)}
          title={label}
          scrollable={false}
        >
          <MoneyKeypad
            value={value}
            onChange={onChangeText}
            onConfirm={() => setStandaloneOpen(false)}
            confirmLabel="Use Amount"
          />
        </AppSheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
