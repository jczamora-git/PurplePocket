import React from 'react';
import { ViewStyle } from 'react-native';
import { FinancialPeriod } from '../../types/finance';
import { SegmentedControl } from '../ui/SegmentedControl';

export interface PeriodSelectorProps {
  value: FinancialPeriod;
  onChange: (period: FinancialPeriod) => void;
  style?: ViewStyle;
}

const PERIOD_OPTIONS: { label: string; value: FinancialPeriod }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
];

export function PeriodSelector({ value, onChange, style }: PeriodSelectorProps) {
  return (
    <SegmentedControl
      options={PERIOD_OPTIONS}
      value={value}
      onChange={onChange}
      size="sm"
      style={style}
    />
  );
}
