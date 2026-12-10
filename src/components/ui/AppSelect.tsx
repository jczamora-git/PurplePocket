import { ChevronDown } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { useSheetNavigator } from '../sheet/SheetContext';
import { SheetOptionRow } from '../sheet/SheetOptionRow';
import { AppSheet } from './AppSheet';
import { AppText } from './AppText';

export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
  subtitle?: string;
}

export interface AppSelectProps<T extends string = string> {
  label?: string;
  value: T | undefined;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

export function AppSelect<T extends string = string>({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select option',
  error,
  disabled = false,
  containerStyle,
}: AppSelectProps<T>) {
  const [standaloneOpen, setStandaloneOpen] = useState(false);
  const sheetNav = useSheetNavigator();
  const { colors, radii, sizes, spacing } = useTheme();
  const selected = options.find((opt) => opt.value === value);

  const renderOptions = (onPick: (v: T) => void) => (
    <View style={{ gap: spacing.xs }}>
      {options.map((opt) => (
        <SheetOptionRow
          key={opt.value}
          title={opt.label}
          subtitle={opt.subtitle}
          selected={opt.value === value}
          onPress={() => onPick(opt.value)}
        />
      ))}
    </View>
  );

  const handleOpen = () => {
    if (sheetNav) {
      sheetNav.push({
        id: `select-${label ?? 'options'}`,
        title: label ?? 'Select',
        scrollable: options.length > 6,
        render: () =>
          renderOptions((val) => {
            onChange(val);
            sheetNav.pop();
          }),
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
        accessibilityLabel={label ?? placeholder}
        disabled={disabled}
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
            opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          },
        ]}
      >
        <AppText
          variant="body"
          tone={selected ? 'primary' : 'subtle'}
          style={{ flex: 1 }}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </AppText>
        <ChevronDown size={sizes.iconSm} color={colors.textMuted} />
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
          title={label ?? 'Select'}
          scrollable={options.length > 6}
        >
          {renderOptions((val) => {
            onChange(val);
            setStandaloneOpen(false);
          })}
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
