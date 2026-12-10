import { Calendar, CheckCircle2, Layers } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CurrencyText, GoalProgressCard } from '../../components/finance';
import { AppScreen, ScreenHeader, SectionHeader } from '../../components/layout';
import {
  AppCard,
  AppSheet,
  AppText,
  Checkbox,
  StatusBadge,
} from '../../components/ui';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useTheme } from '../../theme';
import { FinancialPlan } from '../../types/finance';
import { formatDisplayDate } from '../../utils/format';

export function PlansScreen() {
  const { colors, radii, spacing } = useTheme();
  const dateFormat = usePreferencesStore((s) => s.dateFormat);

  const plans = useFinanceStore((s) => s.plans);
  const togglePlanTask = useFinanceStore((s) => s.togglePlanTask);
  const selectPlanAlternative = useFinanceStore((s) => s.selectPlanAlternative);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const selectedPlan: FinancialPlan | undefined = plans.find(
    (p) => p.id === selectedPlanId
  );

  return (
    <AppScreen scrollable>
      <ScreenHeader
        title="Plans & Goals"
        subtitle="Milestones & Plan A / B scenarios"
      />

      <View style={{ gap: spacing.sectionGap }}>
        <AppCard variant="outlined" padding="md">
          <View style={styles.rowCenter}>
            <Layers size={18} color={colors.primary} style={{ flexShrink: 0 }} />
            <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.sm }}>
              <AppText variant="bodySemiBold">Independent Scenario Costing</AppText>
              <AppText variant="caption" tone="muted">
                Plan A and Plan B costs are tracked separately and never combined.
              </AppText>
            </View>
          </View>
        </AppCard>

        <View style={{ gap: spacing.md }}>
          <SectionHeader title="Active Financial Plans" subtitle={`${plans.length} plans`} />
          {plans.map((plan) => (
            <GoalProgressCard
              key={plan.id}
              plan={plan}
              onPress={() => setSelectedPlanId(plan.id)}
            />
          ))}
        </View>
      </View>

      <AppSheet
        visible={Boolean(selectedPlan)}
        onClose={() => setSelectedPlanId(null)}
        title={selectedPlan?.title ?? 'Plan Details'}
        subtitle={selectedPlan?.categoryName}
      >
        {selectedPlan ? (
          <View style={{ gap: spacing.lg }}>
            <AppText variant="body" tone="muted">
              {selectedPlan.description}
            </AppText>

            <View style={styles.metaStrip}>
              <View style={styles.rowCenter}>
                <Calendar size={14} color={colors.textMuted} />
                <AppText variant="caption" tone="muted" style={{ marginLeft: 5 }}>
                  {selectedPlan.targetDate
                    ? `Target: ${formatDisplayDate(selectedPlan.targetDate, dateFormat)}`
                    : 'Optional target date'}
                </AppText>
              </View>
              <StatusBadge
                label={`${selectedPlan.priority.toUpperCase()} PRIORITY`}
                tone={selectedPlan.priority === 'high' ? 'brand' : 'neutral'}
              />
            </View>

            <View style={{ gap: spacing.sm }}>
              <AppText variant="h3">Alternative Scenarios (Choose One)</AppText>
              <AppText variant="caption" tone="muted">
                Estimated costs are shown per option and are not summed together.
              </AppText>

              {selectedPlan.alternatives.map((alt) => {
                const isSelected = selectedPlan.selectedAlternative === alt.id;
                return (
                  <AppCard
                    key={alt.id}
                    variant={isSelected ? 'tinted' : 'outlined'}
                    padding="md"
                    onPress={() => selectPlanAlternative(selectedPlan.id, alt.id)}
                  >
                    <View style={styles.rowBetween}>
                      <StatusBadge
                        label={alt.label}
                        tone={isSelected ? 'brand' : 'neutral'}
                      />
                      <CurrencyText
                        amount={alt.estimatedCost}
                        variant="h3"
                        tone={isSelected ? 'primary' : 'muted'}
                      />
                    </View>
                    <AppText variant="bodySemiBold" style={{ marginTop: spacing.sm }}>
                      {alt.title}
                    </AppText>
                    <AppText variant="caption" tone="muted" style={{ marginTop: 2 }}>
                      {alt.summary}
                    </AppText>
                    <AppText variant="captionMedium" tone="income" style={{ marginTop: spacing.xs }}>
                      {alt.timelineNote}
                    </AppText>
                  </AppCard>
                );
              })}
            </View>

            <View style={{ gap: spacing.sm }}>
              <View style={styles.rowCenter}>
                <CheckCircle2 size={16} color={colors.primary} />
                <AppText variant="h3" style={{ marginLeft: 6 }}>
                  Tasks & Milestones
                </AppText>
              </View>
              <View
                style={{
                  backgroundColor: colors.surfaceSubtle,
                  borderRadius: radii.md,
                  padding: spacing.md,
                  gap: spacing.md,
                }}
              >
                {selectedPlan.tasks.map((task) => (
                  <Checkbox
                    key={task.id}
                    checked={task.completed}
                    label={task.title}
                    onChange={() => togglePlanTask(selectedPlan.id, task.id)}
                  />
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </AppSheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
