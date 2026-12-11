import { Calendar, ChevronDown } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppSheet } from '../ui/AppSheet';
import { AppText } from '../ui/AppText';
import { DatePickerStepContent } from '../ui/DatePicker';
import { GridColumnConfig } from './types';

export interface EditableCellProps {
  column: GridColumnConfig;
  value: string | number | boolean | undefined;
  onChange: (value: string) => void;
  hasError?: boolean;
  onSubmitEditing?: () => void;
}

export function EditableCell({
  column,
  value,
  onChange,
  hasError = false,
  onSubmitEditing,
}: EditableCellProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const { colors, radii, sizes, spacing, typography } = useTheme();

  const stringValue = value !== undefined && value !== null ? String(value) : '';

  if (column.type === 'date') {
    return (
      <>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${column.title}`}
          onPress={() => setPickerOpen(true)}
          style={[
            styles.cell,
            {
              width: column.width,
              height: sizes.gridRowHeight,
              paddingHorizontal: spacing.sm,
              borderRightColor: colors.divider,
              borderColor: hasError ? colors.danger : 'transparent',
              borderWidth: hasError ? 1 : 0,
            },
          ]}
        >
          <AppText
            variant="caption"
            tone={stringValue ? 'primary' : 'subtle'}
            numberOfLines={1}
            style={{ flex: 1 }}
          >
            {stringValue || column.placeholder || 'Select date'}
          </AppText>
          <Calendar size={12} color={colors.textMuted} />
        </Pressable>

        <AppSheet
          visible={pickerOpen}
          onClose={() => setPickerOpen(false)}
          title="Date"
          scrollable={false}
        >
          <DatePickerStepContent
            initialValue={stringValue || undefined}
            allowClear={!column.required}
            onSelect={(next) => {
              onChange(next ?? '');
              setPickerOpen(false);
            }}
          />
        </AppSheet>
      </>
    );
  }

  if (column.type === 'select' && column.options) {
    const selected = column.options.find((o) => o.value === stringValue || o.label === stringValue);
    return (
      <>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${column.title}`}
          onPress={() => setPickerOpen(true)}
          style={[
            styles.cell,
            {
              width: column.width,
              height: sizes.gridRowHeight,
              paddingHorizontal: spacing.sm,
              borderRightColor: colors.divider,
              borderColor: hasError ? colors.danger : 'transparent',
              borderWidth: hasError ? 1 : 0,
            },
          ]}
        >
          <AppText
            variant="caption"
            tone={selected ? 'primary' : 'subtle'}
            numberOfLines={1}
            style={{ flex: 1 }}
          >
            {selected ? selected.label : column.placeholder ?? 'Select'}
          </AppText>
          <ChevronDown size={13} color={colors.textMuted} />
        </Pressable>

        <AppSheet
          visible={pickerOpen}
          onClose={() => setPickerOpen(false)}
          title={column.title}
          scrollable={column.options.length > 6}
        >
          <View style={{ gap: spacing.xs }}>
            {column.options.map((opt) => {
              const active = opt.value === stringValue || opt.label === stringValue;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    onChange(opt.value);
                    setPickerOpen(false);
                  }}
                  style={[
                    styles.optionItem,
                    {
                      borderRadius: radii.md,
                      padding: spacing.md,
                      backgroundColor: active ? colors.primarySoft : colors.surfaceSubtle,
                    },
                  ]}
                >
                  <AppText variant={active ? 'bodySemiBold' : 'body'}>
                    {opt.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </AppSheet>
      </>
    );
  }

  return (
    <View
      style={[
        styles.cell,
        {
          width: column.width,
          height: sizes.gridRowHeight,
          paddingHorizontal: spacing.sm,
          borderRightColor: colors.divider,
          backgroundColor: focused ? colors.primarySoft : 'transparent',
          borderColor: hasError ? colors.danger : focused ? colors.primary : 'transparent',
          borderWidth: hasError || focused ? 1 : 0,
        },
      ]}
    >
      <TextInput
        value={stringValue}
        onChangeText={(text) => {
          if (column.type === 'number') {
            onChange(text.replace(/[^0-9.]/g, ''));
          } else {
            onChange(text);
          }
        }}
        placeholder={column.placeholder ?? ''}
        placeholderTextColor={colors.textSubtle}
        keyboardType={column.type === 'number' ? 'decimal-pad' : 'default'}
        returnKeyType="next"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmitEditing}
        accessibilityLabel={column.title}
        style={[
          column.type === 'number' ? typography.mono : typography.caption,
          styles.input,
          {
            color: colors.textPrimary,
            textAlign: column.align ?? 'left',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    textAlignVertical: 'center',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : null),
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
