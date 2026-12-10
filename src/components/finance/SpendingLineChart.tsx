import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../../theme';
import { PeriodBucketPoint } from '../../utils/analytics';
import { AppText } from '../ui/AppText';
import { CurrencyText } from './CurrencyText';

export interface SpendingLineChartProps {
  points: PeriodBucketPoint[];
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function SpendingLineChart({ points }: SpendingLineChartProps) {
  const { colors, radii, spacing } = useTheme();
  const [chartWidth, setChartWidth] = useState(280);

  const defaultIdx = React.useMemo(() => {
    for (let i = points.length - 1; i >= 0; i--) {
      if (points[i].expense > 0) return i;
    }
    return Math.max(0, points.length - 1);
  }, [points]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);

  useEffect(() => {
    setSelectedIdx(defaultIdx);
  }, [defaultIdx]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 80) setChartWidth(w);
  };

  const hasAnyExpense = points.some((p) => p.expense > 0);
  const chartHeight = 148;
  const padX = 16;
  const padY = 18;
  const maxVal = Math.max(...points.map((p) => p.expense), 1);

  const coords = points.map((p, idx) => ({
    x:
      points.length <= 1
        ? chartWidth / 2
        : padX + (idx * (chartWidth - padX * 2)) / (points.length - 1),
    y: chartHeight - padY - (p.expense / maxVal) * (chartHeight - padY * 2),
  }));

  const linePath = buildSmoothPath(coords);
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${chartHeight} L ${coords[0].x} ${chartHeight} Z`
      : '';

  const selectedPoint = points[selectedIdx];
  const selectedCoord = coords[selectedIdx];

  return (
    <View onLayout={handleLayout}>
      {/* Selected Point Tooltip */}
      {selectedPoint && hasAnyExpense ? (
        <View style={[styles.tooltipRow, { marginBottom: spacing.xs }]}>
          <View
            style={[
              styles.tooltipPill,
              {
                backgroundColor: colors.primarySoft,
                borderRadius: radii.pill,
                borderColor: colors.primary,
              },
            ]}
          >
            <AppText variant="caption" tone="muted" style={{ marginRight: 6 }}>
              {selectedPoint.fullLabel}
            </AppText>
            <CurrencyText
              amount={selectedPoint.expense}
              variant="captionMedium"
              tone="brand"
            />
          </View>
        </View>
      ) : null}

      {!hasAnyExpense ? (
        <View
          style={[
            styles.emptyBox,
            {
              backgroundColor: colors.surfaceSubtle,
              borderRadius: radii.md,
            },
          ]}
        >
          <AppText variant="caption" tone="muted">
            No spending recorded for this period.
          </AppText>
        </View>
      ) : (
        <>
          <Svg width={chartWidth} height={chartHeight}>
            <Defs>
              <SvgLinearGradient id="lavenderArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={colors.primary} stopOpacity={0.28} />
                <Stop offset="100%" stopColor={colors.primary} stopOpacity={0.01} />
              </SvgLinearGradient>
            </Defs>

            {/* Minimal horizontal grid lines */}
            {[0.25, 0.5, 0.75].map((ratio) => {
              const y = padY + ratio * (chartHeight - padY * 2);
              return (
                <Line
                  key={ratio}
                  x1={padX}
                  x2={chartWidth - padX}
                  y1={y}
                  y2={y}
                  stroke={colors.divider}
                  strokeWidth={1}
                  strokeDasharray="3 4"
                />
              );
            })}

            {/* Vertical guide for selected point */}
            {selectedCoord ? (
              <Line
                x1={selectedCoord.x}
                x2={selectedCoord.x}
                y1={selectedCoord.y}
                y2={chartHeight}
                stroke={colors.primary}
                strokeWidth={1}
                strokeDasharray="3 3"
                opacity={0.5}
              />
            ) : null}

            {areaPath ? <Path d={areaPath} fill="url(#lavenderArea)" /> : null}
            {linePath ? (
              <Path d={linePath} stroke={colors.primary} strokeWidth={2.5} fill="none" />
            ) : null}

            {coords.map((pt, idx) => {
              const active = idx === selectedIdx;
              return (
                <Circle
                  key={points[idx]?.key ?? idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 6 : 3.5}
                  fill={active ? colors.primary : colors.surface}
                  stroke={colors.primary}
                  strokeWidth={active ? 2.5 : 1.5}
                  onPress={() => setSelectedIdx(idx)}
                />
              );
            })}
          </Svg>

          <View style={styles.axisLabels}>
            {points.map((pt, idx) => {
              const active = idx === selectedIdx;
              return (
                <Pressable
                  key={pt.key}
                  onPress={() => setSelectedIdx(idx)}
                  hitSlop={6}
                  style={[
                    styles.axisPill,
                    {
                      borderRadius: radii.pill,
                      backgroundColor: active ? colors.primarySoft : 'transparent',
                    },
                  ]}
                >
                  <AppText
                    variant="label"
                    tone={active ? 'brand' : 'muted'}
                    numberOfLines={1}
                    style={{ fontSize: 10 }}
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
  );
}

const styles = StyleSheet.create({
  tooltipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  emptyBox: {
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
  },
  axisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  axisPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
