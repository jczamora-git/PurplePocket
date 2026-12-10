import { ChevronDown, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { formatGroupDateHeader } from '../../utils/format';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface DateGroupHeaderProps {
  date: string;
  count: number;
  incomeTotal: number;
  expenseTotal: number;
  collapsed?: boolean;
  onToggle?: () => void;
}

export function DateGroupHeader({
  date,
  count,
  incomeTotal,
  expenseTotal,
  collapsed = false,
  onToggle,
}: DateGroupHeaderProps) {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={`${formatGroupDateHeader(date, dateFormat)}, ${count} entries`}
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceSubtle,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.left}>
        {onToggle ? (
          collapsed ? (
            <ChevronRight size={16} color={colors.textMuted} style={{ marginRight: 6, flexShrink: 0 }} />
          ) : (
            <ChevronDown size={16} color={colors.textMuted} style={{ marginRight: 6, flexShrink: 0 }} />
          )
        ) : null}
        <AppText variant="bodySemiBold" numberOfLines={1} style={{ flexShrink: 1 }}>
          {formatGroupDateHeader(date, dateFormat)}
        </AppText>
        <View
          style={[
            styles.countPill,
            {
              backgroundColor: colors.surface,
              borderRadius: radii.pill,
              marginLeft: spacing.xs,
              flexShrink: 0,
            },
          ]}
        >
          <AppText variant="label" tone="muted">
            {count}
          </AppText>
        </View>
      </View>

      <View style={styles.totals}>
        {incomeTotal > 0 ? (
          <CurrencyText amount={incomeTotal} showSign compact tone="income" variant="captionMedium" />
        ) : null}
        {expenseTotal > 0 ? (
          <CurrencyText
            amount={-expenseTotal}
            showSign
            compact
            tone="expense"
            variant="captionMedium"
          />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  countPill: {
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  totals: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
