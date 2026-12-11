import { format } from 'date-fns';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import {
  buildMonthGrid,
  formatLocalIso,
  getTodayIso,
  parseLocalDate,
  shiftLocalDays,
  WEEKDAY_LABELS,
} from '../../utils/calendar';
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

export function DatePickerStepContent({
  initialValue,
  allowClear,
  onSelect,
}: {
  initialValue?: string;
  allowClear: boolean;
  onSelect: (next: string | undefined) => void;
}) {
  const dateFormat = usePreferencesStore((s) => s.dateFormat);
  const { colors, radii, spacing } = useTheme();

  const initialDate = parseLocalDate(initialValue) ?? new Date();
  const [draft, setDraft] = useState<string | undefined>(
    initialValue ? formatLocalIso(initialDate) : undefined
  );
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const today = new Date();
  const todayIso = getTodayIso();
  const presets = [
    { label: 'Today', iso: todayIso },
    { label: 'Yesterday', iso: formatLocalIso(shiftLocalDays(today, -1)) },
    { label: 'Tomorrow', iso: formatLocalIso(shiftLocalDays(today, 1)) },
    { label: '+7 Days', iso: formatLocalIso(shiftLocalDays(today, 7)) },
  ];

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthLabel = format(new Date(viewYear, viewMonth, 1), 'MMMM');

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleSelectIso = (iso: string) => {
    setDraft(iso);
    const parsed = parseLocalDate(iso);
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  };

  const selectedPreview = draft
    ? formatDisplayDate(draft, dateFormat)
    : 'No date selected';

  return (
    <View style={{ gap: spacing.md }}>
      {/* Selected Date Preview */}
      <View
        style={[
          styles.previewBox,
          {
            backgroundColor: colors.surfaceSubtle,
            borderRadius: radii.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          },
        ]}
      >
        <AppText variant="caption" tone="muted">
          Selected Date
        </AppText>
        <AppText variant="bodySemiBold" tone={draft ? 'brand' : 'subtle'}>
          {selectedPreview}
        </AppText>
      </View>

      {/* Quick Presets */}
      <View style={styles.presetsRow}>
        {presets.map((p) => {
          const active = draft === p.iso;
          return (
            <Pressable
              key={p.label}
              onPress={() => handleSelectIso(p.iso)}
              accessibilityRole="button"
              accessibilityLabel={p.label}
              style={[
                styles.presetChip,
                {
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.md,
                  paddingVertical: 6,
                  backgroundColor: active ? colors.primarySoft : colors.surfaceSubtle,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.borderSubtle,
                },
              ]}
            >
              <AppText variant="captionMedium" tone={active ? 'brand' : 'primary'}>
                {p.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Month & Year Navigation */}
      <View style={styles.navRow}>
        <View style={styles.navGroup}>
          <IconButton
            accessibilityLabel="Previous year"
            size="sm"
            variant="subtle"
            onPress={() => setViewYear((y) => y - 1)}
            icon={<ChevronsLeft size={15} color={colors.textMuted} />}
          />
          <IconButton
            accessibilityLabel="Previous month"
            size="sm"
            variant="subtle"
            onPress={() => shiftMonth(-1)}
            icon={<ChevronLeft size={16} color={colors.textPrimary} />}
          />
        </View>

        <View style={styles.monthYearCenter}>
          <AppText variant="bodySemiBold">{monthLabel}</AppText>
          <AppText variant="bodySemiBold" tone="brand" style={{ marginLeft: 6 }}>
            {viewYear}
          </AppText>
        </View>

        <View style={styles.navGroup}>
          <IconButton
            accessibilityLabel="Next month"
            size="sm"
            variant="subtle"
            onPress={() => shiftMonth(1)}
            icon={<ChevronRight size={16} color={colors.textPrimary} />}
          />
          <IconButton
            accessibilityLabel="Next year"
            size="sm"
            variant="subtle"
            onPress={() => setViewYear((y) => y + 1)}
            icon={<ChevronsRight size={15} color={colors.textMuted} />}
          />
        </View>
      </View>

      {/* Weekday Headings */}
      <View style={styles.weekRow}>
        {WEEKDAY_LABELS.map((day) => (
          <View key={day} style={styles.dayCell}>
            <AppText variant="label" tone="muted" style={{ fontSize: 10 }}>
              {day}
            </AppText>
          </View>
        ))}
      </View>

      {/* Inline Calendar Grid */}
      <View style={styles.gridWrap}>
        {cells.map((cell) => {
          const isSelected = draft === cell.iso;
          return (
            <Pressable
              key={cell.iso}
              onPress={() => handleSelectIso(cell.iso)}
              accessibilityRole="button"
              accessibilityLabel={cell.iso}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.dayCell,
                styles.dateBtn,
                {
                  borderRadius: radii.md,
                  backgroundColor: isSelected
                    ? colors.primary
                    : cell.isToday
                    ? colors.primarySoft
                    : 'transparent',
                  borderWidth: cell.isToday && !isSelected ? 1 : 0,
                  borderColor: colors.primary,
                  opacity: cell.inCurrentMonth ? 1 : 0.35,
                },
              ]}
            >
              <AppText
                variant={isSelected || cell.isToday ? 'bodySemiBold' : 'body'}
                style={{
                  fontSize: 13,
                  color: isSelected
                    ? colors.primaryTextOnBrand
                    : cell.isToday
                    ? colors.primary
                    : colors.textPrimary,
                }}
              >
                {cell.dayNumber}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Footer */}
      <View style={styles.footerRow}>
        {allowClear ? (
          <AppButton
            title="Clear Date"
            variant="ghost"
            onPress={() => onSelect(undefined)}
          />
        ) : (
          <View />
        )}
        <AppButton
          title="Done"
          onPress={() => onSelect(draft ?? todayIso)}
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
  const { colors, radii, sizes, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const handleOpen = () => {
    if (sheetNav) {
      sheetNav.push({
        id: `date-pick-${label ?? 'date'}`,
        title: label ?? 'Select Date',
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
        <AppText
          variant="body"
          tone={value ? 'primary' : 'subtle'}
          style={{ flex: 1 }}
          numberOfLines={1}
        >
          {value ? formatDisplayDate(value, dateFormat) : placeholder}
        </AppText>
        {allowClear && value ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onChange(undefined);
            }}
            hitSlop={8}
            accessibilityLabel="Clear date"
          >
            <X size={15} color={colors.textMuted} />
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
          title={label ?? 'Select Date'}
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
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {},
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  monthYearCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weekRow: {
    flexDirection: 'row',
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBtn: {
    height: 36,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
