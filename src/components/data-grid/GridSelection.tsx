import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { Checkbox } from '../ui/Checkbox';
import { GridRowStatus } from './types';

export interface GridSelectionProps {
  selected: boolean;
  onToggle: () => void;
  rowLabel?: string;
  rowStatus?: GridRowStatus;
  hasError?: boolean;
}

export function GridSelection({
  selected,
  onToggle,
  rowLabel = 'Select row',
  rowStatus = 'saved',
  hasError = false,
}: GridSelectionProps) {
  const { colors, sizes } = useTheme();

  const dotColor = hasError
    ? colors.expense
    : rowStatus === 'modified'
    ? colors.warning
    : rowStatus === 'draft'
    ? colors.primary
    : rowStatus === 'placeholder'
    ? 'transparent'
    : colors.income;

  return (
    <View
      style={[
        styles.cell,
        {
          height: sizes.gridRowHeight,
          borderRightColor: colors.divider,
        },
      ]}
    >
      <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
      <Checkbox checked={selected} onChange={onToggle} accessibilityLabel={rowLabel} />
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: 48,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 99,
  },
});
