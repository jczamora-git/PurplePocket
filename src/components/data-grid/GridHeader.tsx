import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';
import { Checkbox } from '../ui/Checkbox';
import { GridColumnConfig } from './types';

export interface GridHeaderProps {
  columns: GridColumnConfig[];
  allSelected: boolean;
  onToggleSelectAll: () => void;
}

export function GridHeader({
  columns,
  allSelected,
  onToggleSelectAll,
}: GridHeaderProps) {
  const { colors, sizes, spacing } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          height: sizes.gridHeaderHeight,
          backgroundColor: colors.surfaceSubtle,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.checkCol,
          {
            height: sizes.gridHeaderHeight,
            borderRightColor: colors.divider,
            paddingHorizontal: spacing.xs,
          },
        ]}
      >
        <Checkbox
          checked={allSelected}
          onChange={onToggleSelectAll}
          accessibilityLabel="Select all rows"
        />
      </View>

      {columns.map((col) => (
        <View
          key={col.key}
          style={[
            styles.colCell,
            {
              width: col.width,
              height: sizes.gridHeaderHeight,
              paddingHorizontal: spacing.sm,
              borderRightColor: colors.divider,
              justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start',
            },
          ]}
        >
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {col.title.toUpperCase()}
            {col.required ? ' *' : ''}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 0,
    flexShrink: 0,
    borderBottomWidth: 1,
  },
  checkCol: {
    width: 48,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  colCell: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
  },
});
