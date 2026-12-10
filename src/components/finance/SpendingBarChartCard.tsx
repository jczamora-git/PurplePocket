import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme';
import { FinancialPeriod } from '../../types/finance';
import { PeriodBucketPoint } from '../../utils/analytics';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface SpendingBarChartCardProps {
  points: PeriodBucketPoint[];
  period: FinancialPeriod;
  onPeriodChange: (period: FinancialPeriod) => void;
  onSeeDetails?: () => void;
}

const PERIOD_CHIPS: { label: string; value: FinancialPeriod }[] = [
  { label: '7D', value: 'daily' },
  { label: '6W', value: 'weekly' },
  { label: '6M', value: 'monthly' },
];

export function SpendingBarChartCard({
  points,
  period,
  onPeriodChange,
}: SpendingBarChartCardProps) {
  const { colors, radii, shadows, spacing, isDark } = useTheme();
  const [chartWidth, setChartWidth] = useState(280);

  // Default selected bar to the latest non-zero bar, or last bar
  const defaultIdx = React.useMemo(() => {
    for (let i = points.length - 1; i >= 0; i--) {
      if (points[i].expense > 0) return i;
    }
    return Math.max(0, points.length - 1);
  }, [points]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);

  useEffect(() => {
    setSelectedIdx(defaultIdx);
  }, [defaultIdx, period]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 60) setChartWidth(w);
  };

  const maxExpense = Math.max(...points.map((p) => p.expense), 1);
  const hasAnyExpense = points.some((p) => p.expense > 0);
  const chartHeight = 112;
  const barSlot = points.length > 0 ? chartWidth / points.length : chartWidth;
  const barWidth = Math.min(26, Math.max(14, Math.floor(barSlot * 0.48)));
  const selectedPoint = points[selectedIdx];

  return (
    <View
      style={[
        styles.card,
        isDark ? shadows.none : shadows.card,
        {
          backgroundColor: colors.darkChartSurface,
          borderRadius: radii.xl,
          padding: spacing.lg,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="h3" style={{ color: colors.darkChartText }} numberOfLines={1}>
            Spending Analysis
          </AppText>
          {selectedPoint ? (
            <AppText
              variant="caption"
              style={{ color: colors.darkChartTextMuted, marginTop: 2 }}
              numberOfLines={1}
            >
              {selectedPoint.fullLabel}
            </AppText>
          ) : null}
        </View>

        <View
          style={[
            styles.periodGroup,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderRadius: radii.pill,
            },
          ]}
        >
          {PERIOD_CHIPS.map((chip) => {
            const active = period === chip.value;
            return (
              <Pressable
                key={chip.value}
                onPress={() => onPeriodChange(chip.value)}
                accessibilityRole="button"
                accessibilityLabel={`Show ${chip.label} spending`}
                style={[
                  styles.periodChip,
                  {
                    borderRadius: radii.pill,
                    backgroundColor: active ? colors.primary : 'transparent',
                  },
                ]}
              >
                <AppText
                  variant="label"
                  style={{
                    color: active ? colors.primaryTextOnBrand : colors.darkChartTextMuted,
                    fontSize: 10,
                  }}
                >
                  {chip.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Selected value tooltip */}
      <View style={[styles.tooltipRow, { marginTop: spacing.md }]}>
        {selectedPoint ? (
          <View
            style={[
              styles.tooltipPill,
              {
                backgroundColor: 'rgba(159, 161, 255, 0.18)',
                borderRadius: radii.pill,
                borderColor: 'rgba(159, 161, 255, 0.35)',
              },
            ]}
          >
            <CurrencyText
              amount={selectedPoint.expense}
              variant="captionMedium"
              style={{ color: colors.secondary }}
            />
          </View>
        ) : null}
      </View>

      <View onLayout={handleLayout} style={{ marginTop: spacing.xs }}>
        {!hasAnyExpense ? (
          <View style={styles.emptyWrap}>
            <AppText variant="caption" style={{ color: colors.darkChartTextMuted }}>
              No expenses recorded in this period yet.
            </AppText>
          </View>
        ) : (
          <>
            <Svg width={chartWidth} height={chartHeight}>
              <Defs>
                <SvgLinearGradient id="activeBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor={colors.secondary} stopOpacity={1} />
                  <Stop offset="100%" stopColor={colors.primary} stopOpacity={0.85} />
                </SvgLinearGradient>
              </Defs>
              {points.map((pt, idx) => {
                const isSelected = idx === selectedIdx;
                const rawH = Math.round((pt.expense / maxExpense) * (chartHeight - 10));
                const h = pt.expense > 0 ? Math.max(10, rawH) : 6;
                const x = idx * barSlot + (barSlot - barWidth) / 2;
                const y = chartHeight - h;

                return (
                  <Rect
                    key={pt.key}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={h}
                    rx={barWidth / 2}
                    fill={isSelected ? 'url(#activeBarGrad)' : colors.darkChartBarDim}
                    onPress={() => setSelectedIdx(idx)}
                  />
                );
              })}
            </Svg>

            <View style={styles.labelsRow}>
              {points.map((pt, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <Pressable
                    key={pt.key}
                    onPress={() => setSelectedIdx(idx)}
                    style={[styles.labelCell, { width: barSlot }]}
                  >
                    <AppText
                      variant="label"
                      numberOfLines={1}
                      style={{
                        color: isSelected ? colors.secondary : colors.darkChartTextMuted,
                        fontSize: 10,
                      }}
                    >
                      {pt.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  periodGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    flexShrink: 0,
  },
  periodChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tooltipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tooltipPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  labelCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
