import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { EditableCell } from './EditableCell';
import { GridSelection } from './GridSelection';
import { GridColumnConfig, GridRowData } from './types';

export interface GridRowProps {
  row: GridRowData;
  columns: GridColumnConfig[];
  selected: boolean;
  errors?: Record<string, string>;
  onToggleSelect: () => void;
  onCellChange: (columnKey: string, value: string) => void;
}

export function GridRow({
  row,
  columns,
  selected,
  errors,
  onToggleSelect,
  onCellChange,
}: GridRowProps) {
  const { colors, sizes } = useTheme();
  const hasError = Boolean(errors && Object.keys(errors).length > 0);
  const status = row.rowStatus ?? (row.isNewDraft ? 'placeholder' : 'saved');

  return (
    <View
      style={[
        styles.row,
        {
          height: sizes.gridRowHeight,
          backgroundColor: selected
            ? colors.primarySoft
            : status === 'placeholder'
            ? colors.surfaceSubtle
            : colors.surface,
          borderBottomColor: colors.divider,
        },
      ]}
    >
      <GridSelection
        selected={selected}
        onToggle={onToggleSelect}
        rowLabel={`Select row ${row.id}`}
        rowStatus={status}
        hasError={hasError}
      />
      {columns.map((col) => (
        <EditableCell
          key={col.key}
          column={col}
          value={row[col.key]}
          hasError={Boolean(errors?.[col.key])}
          onChange={(val) => onCellChange(col.key, val)}
        />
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
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
