import { Calendar, CheckCircle2 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { FinancialPlan } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { StatusBadge } from '../ui/StatusBadge';
import { CurrencyText } from './CurrencyText';

export interface GoalProgressCardProps {
  plan: FinancialPlan;
  onPress?: () => void;
  compact?: boolean;
}

export function GoalProgressCard({
  plan,
  onPress,
  compact = false,
}: GoalProgressCardProps) {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const activeAlt =
    plan.alternatives.find((a) => a.id === plan.selectedAlternative) ??
    plan.alternatives[0];
  const target = activeAlt ? activeAlt.estimatedCost : plan.targetAmount;
  const pct = target > 0 ? Math.min(100, Math.round((plan.savedAmount / target) * 100)) : 0;
  const completedTasks = plan.tasks.filter((t) => t.completed).length;

  return (
    <AppCard
      variant="elevated"
      padding={compact ? 'sm' : 'md'}
      onPress={onPress}
      accessibilityLabel={`${plan.title}, ${pct}% funded`}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1, marginRight: spacing.sm }}>
          <AppText variant="bodySemiBold" numberOfLines={1}>
            {plan.title}
          </AppText>
          {activeAlt ? (
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {activeAlt.label}: {activeAlt.title}
            </AppText>
          ) : null}
        </View>
        <StatusBadge
          label={plan.priority.toUpperCase()}
          tone={plan.priority === 'high' ? 'brand' : 'neutral'}
        />
      </View>

      <View style={[styles.amountsRow, { marginTop: spacing.md }]}>
        <View style={styles.amountsLeft}>
          <CurrencyText amount={plan.savedAmount} variant="h3" tone="income" />
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {' '}
            of <CurrencyText amount={target} variant="captionMedium" tone="muted" />
          </AppText>
        </View>
        <AppText variant="captionMedium" tone="brand" style={{ marginLeft: 8, flexShrink: 0 }}>
          {pct}%
        </AppText>
      </View>

      <View
        style={[
          styles.track,
          {
            backgroundColor: colors.surfaceSubtle,
            borderRadius: radii.pill,
            marginTop: spacing.xs,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${pct}%`,
              backgroundColor: pct >= 100 ? colors.income : colors.primary,
              borderRadius: radii.pill,
            },
          ]}
        />
      </View>

      {!compact ? (
        <View style={[styles.metaRow, { marginTop: spacing.sm }]}>
          <View style={styles.metaItem}>
            <Calendar size={12} color={colors.textMuted} />
            <AppText variant="caption" tone="muted" style={{ marginLeft: 4 }}>
              {plan.targetDate
                ? formatDisplayDate(plan.targetDate, dateFormat)
                : 'No target date'}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <CheckCircle2 size={12} color={colors.textMuted} />
            <AppText variant="caption" tone="muted" style={{ marginLeft: 4 }}>
              {completedTasks}/{plan.tasks.length} tasks
            </AppText>
          </View>
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  amountsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  amountsLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flex: 1,
    minWidth: 0,
  },
  track: {
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
