import { addDays, format, parseISO, subDays } from 'date-fns';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { formatDisplayDate } from '../../utils/format';
import { useSheetNavigator } from '../sheet/SheetContext';
import { AppButton } from './AppButton';
import { AppSheet } from './AppSheet';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export interface DatePickerProps {
  label?: string;
  value?: string; // YYYY-MM-DD
  onChange: (dateStr: string | undefined) => void;
  allowClear?: boolean;
  placeholder?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

function DatePickerStepContent({
  initialValue,
  allowClear,
  onSelect,
}: {
  initialValue?: string;
  allowClear: boolean;
  onSelect: (next: string | undefined) => void;
}) {
  const [draft, setDraft] = useState<string | undefined>(initialValue);
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const { colors, radii, sizes, spacing } = useTheme();

  const current = draft ? parseISO(draft) : new Date();
  const presets = [
    { label: 'Today', date: new Date() },
    { label: 'Yesterday', date: subDays(new Date(), 1) },
    { label: 'Tomorrow', date: addDays(new Date(), 1) },
    { label: '+7 days', date: addDays(new Date(), 7) },
  ];

  const shiftDay = (delta: number) => {
    const next = delta > 0 ? addDays(current, delta) : subDays(current, Math.abs(delta));
    setDraft(format(next, 'yyyy-MM-dd'));
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={[
          styles.stepper,
          {
            backgroundColor: colors.surfaceSubtle,
            borderRadius: radii.lg,
            padding: spacing.md,
          },
        ]}
      >
        <IconButton
          accessibilityLabel="Previous day"
          variant="surface"
          onPress={() => shiftDay(-1)}
          icon={<ChevronLeft size={sizes.iconMd} color={colors.textPrimary} />}
        />
        <View style={{ alignItems: 'center' }}>
          <AppText variant="h3">{format(current, 'EEEE')}</AppText>
          <AppText variant="body" tone="muted">
            {format(current, dateFormat)}
          </AppText>
        </View>
        <IconButton
          accessibilityLabel="Next day"
          variant="surface"
          onPress={() => shiftDay(1)}
          icon={<ChevronRight size={sizes.iconMd} color={colors.textPrimary} />}
        />
      </View>

      <View style={styles.presetsRow}>
        {presets.map((p) => {
          const iso = format(p.date, 'yyyy-MM-dd');
          const active = draft === iso;
          return (
            <Pressable
              key={p.label}
              onPress={() => onSelect(iso)}
              style={[
                styles.presetChip,
                {
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  backgroundColor: active ? colors.primarySoft : colors.surfaceSubtle,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.borderSubtle,
                },
              ]}
            >
              <AppText variant="captionMedium">{p.label}</AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footerRow}>
        {allowClear ? (
          <AppButton
            title="No Date"
            variant="ghost"
            onPress={() => onSelect(undefined)}
          />
        ) : (
          <View />
        )}
        <AppButton
          title="Done"
          onPress={() => onSelect(draft ?? format(current, 'yyyy-MM-dd'))}
        />
      </View>
    </View>
  );
}

export function DatePicker({
  label,
  value,
  onChange,
  allowClear = false,
  placeholder = 'Select date',
  error,
  containerStyle,
}: DatePickerProps) {
  const [standaloneOpen, setStandaloneOpen] = useState(false);
  const sheetNav = useSheetNavigator();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const { colors, radii, sizes, spacing } = useTheme();

  const handleOpen = () => {
    if (sheetNav) {
      sheetNav.push({
        id: `date-${label ?? 'picker'}`,
        title: label ?? 'Choose Date',
        scrollable: false,
        render: () => (
          <DatePickerStepContent
            initialValue={value}
            allowClear={allowClear}
            onSelect={(next) => {
              onChange(next);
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
        accessibilityLabel={label ?? placeholder}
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
        <Calendar size={sizes.iconSm} color={colors.textMuted} style={{ marginRight: spacing.sm }} />
        <AppText variant="body" tone={value ? 'primary' : 'subtle'} style={{ flex: 1 }}>
          {value ? formatDisplayDate(value, dateFormat) : placeholder}
        </AppText>
        {allowClear && value ? (
          <Pressable
            onPress={() => onChange(undefined)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear date"
          >
            <X size={sizes.iconSm} color={colors.textMuted} />
          </Pressable>
        ) : null}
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
          title={label ?? 'Choose Date'}
          scrollable={false}
        >
          <DatePickerStepContent
            initialValue={value}
            allowClear={allowClear}
            onSelect={(next) => {
              onChange(next);
              setStandaloneOpen(false);
            }}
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
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
