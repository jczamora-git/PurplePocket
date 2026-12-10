import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppButton } from '../ui/AppButton';
import { AppSelect } from '../ui/AppSelect';
import { AppSheet } from '../ui/AppSheet';
import { AppText } from '../ui/AppText';
import { Checkbox } from '../ui/Checkbox';
import { BulkActionBar } from './BulkActionBar';
import { GridHeader } from './GridHeader';
import { GridRow } from './GridRow';
import { GridToolbar } from './GridToolbar';
import { GridColumnConfig, GridRowData, GridRowStatus } from './types';

export interface FinanceDataGridProps {
  title?: string;
  columns: GridColumnConfig[];
  initialRows: GridRowData[];
  createEmptyRow: () => GridRowData;
  onSaveAll?: (rows: GridRowData[]) => void;
}

export function FinanceDataGrid({
  title = 'Finance Sheet',
  columns,
  initialRows,
  createEmptyRow,
  onSaveAll,
}: FinanceDataGridProps) {
  const { colors, radii, spacing } = useTheme();
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set());
  const [columnsSheetOpen, setColumnsSheetOpen] = useState(false);

  const makePlaceholder = (): GridRowData => ({
    ...createEmptyRow(),
    isNewDraft: true,
    rowStatus: 'placeholder',
  });

  const [rows, setRows] = useState<GridRowData[]>(() => [
    ...initialRows.map((r) => ({ ...r, rowStatus: r.rowStatus ?? ('saved' as const) })),
    makePlaceholder(),
  ]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(new Set());
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [bulkSheetOpen, setBulkSheetOpen] = useState(false);
  const [bulkColumnKey, setBulkColumnKey] = useState<string>('');
  const [bulkValue, setBulkValue] = useState<string>('');

  useEffect(() => {
    setRows((prev) => {
      // Preserve unsaved draft/modified rows when initialRows refreshes
      const unsavedDrafts = prev.filter(
        (r) => r.rowStatus === 'draft' && !initialRows.some((ir) => ir.id === r.id)
      );
      return [
        ...initialRows.map((r) => ({ ...r, rowStatus: 'saved' as const })),
        ...unsavedDrafts,
        makePlaceholder(),
      ];
    });
    setSelectedIds([]);
  }, [initialRows]);

  const visibleColumns = useMemo(
    () => columns.filter((c) => c.visible !== false && !hiddenCols.has(c.key)),
    [columns, hiddenCols]
  );

  const rowErrors = useMemo(() => {
    const map: Record<string, Record<string, string>> = {};
    rows.forEach((row) => {
      // Untouched placeholder rows are NEVER invalid
      if (row.rowStatus === 'placeholder') return;

      const errs: Record<string, string> = {};
      visibleColumns.forEach((col) => {
        const val = row[col.key];
        if (col.required && (val === undefined || String(val).trim() === '')) {
          errs[col.key] = 'Required';
        }
        if (col.type === 'number' && val !== undefined && String(val).trim() !== '') {
          const num = Number(val);
          if (Number.isNaN(num) || num < 0) {
            errs[col.key] = 'Invalid number';
          }
        }
      });
      if (Object.keys(errs).length > 0) {
        map[row.id] = errs;
      }
    });
    return map;
  }, [rows, visibleColumns]);

  const errorCount = Object.keys(rowErrors).length;

  const handleCellChange = (rowId: string, columnKey: string, value: string) => {
    setStatusNote(null);
    setRows((prev) => {
      const updated = prev.map((r) => {
        if (r.id !== rowId) return r;
        const nextStatus: GridRowStatus =
          r.rowStatus === 'placeholder' || r.rowStatus === 'draft' ? 'draft' : 'modified';
        return {
          ...r,
          [columnKey]: value,
          isNewDraft: nextStatus === 'draft',
          rowStatus: nextStatus,
        };
      });
      const last = updated[updated.length - 1];
      if (last && last.rowStatus !== 'placeholder') {
        updated.push(makePlaceholder());
      }
      return updated;
    });
    setDirtyIds((prev) => new Set(prev).add(rowId));
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, makePlaceholder()]);
  };

  const handleUndoUnsaved = () => {
    setRows([
      ...initialRows.map((r) => ({ ...r, rowStatus: 'saved' as const })),
      makePlaceholder(),
    ]);
    setDirtyIds(new Set());
    setSelectedIds([]);
    setStatusNote('Reverted unsaved sheet edits.');
  };

  const handleToggleSelect = (rowId: string) => {
    setSelectedIds((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === rows.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((r) => r.id));
    }
  };

  const handleDuplicateSelected = () => {
    const clones: GridRowData[] = [];
    rows.forEach((r) => {
      if (selectedIds.includes(r.id) && r.rowStatus !== 'placeholder') {
        const cloneId = `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        clones.push({ ...r, id: cloneId, isNewDraft: true, rowStatus: 'draft' });
      }
    });
    if (clones.length > 0) {
      setRows((prev) => {
        const withoutPlaceholder = prev.filter((r) => r.rowStatus !== 'placeholder');
        return [...withoutPlaceholder, ...clones, makePlaceholder()];
      });
      setDirtyIds((prev) => {
        const next = new Set(prev);
        clones.forEach((c) => next.add(c.id));
        return next;
      });
      setSelectedIds([]);
      setStatusNote(`Duplicated ${clones.length} row(s) as drafts.`);
    }
  };

  const handleFillDown = () => {
    const selectedRows = rows.filter(
      (r) => selectedIds.includes(r.id) && r.rowStatus !== 'placeholder'
    );
    if (selectedRows.length < 2) return;
    const source = selectedRows[0];
    setRows((prev) =>
      prev.map((r) => {
        if (!selectedIds.includes(r.id) || r.id === source.id || r.rowStatus === 'placeholder') {
          return r;
        }
        return {
          ...r,
          categoryName: source.categoryName ?? r.categoryName,
          walletName: source.walletName ?? r.walletName,
          rowStatus: r.rowStatus === 'draft' ? 'draft' : 'modified',
        };
      })
    );
    setDirtyIds((prev) => {
      const next = new Set(prev);
      selectedIds.forEach((id) => next.add(id));
      return next;
    });
    setStatusNote(`Filled category & wallet down to ${selectedRows.length - 1} row(s).`);
  };

  const handleDeleteSelected = () => {
    setRows((prev) => {
      const remaining = prev.filter((r) => !selectedIds.includes(r.id));
      const hasPlaceholder = remaining.some((r) => r.rowStatus === 'placeholder');
      return hasPlaceholder ? remaining : [...remaining, makePlaceholder()];
    });
    setSelectedIds([]);
    setStatusNote('Removed selected rows from local sheet.');
  };

  const selectColumns = visibleColumns.filter((c) => c.type === 'select' && c.options?.length);

  const handleApplyBulkEdit = () => {
    if (!bulkColumnKey || !bulkValue) return;
    setRows((prev) =>
      prev.map((r) =>
        selectedIds.includes(r.id)
          ? {
              ...r,
              [bulkColumnKey]: bulkValue,
              isNewDraft: r.rowStatus === 'placeholder' ? true : r.isNewDraft,
              rowStatus:
                r.rowStatus === 'placeholder' || r.rowStatus === 'draft'
                  ? 'draft'
                  : 'modified',
            }
          : r
      )
    );
    setDirtyIds((prev) => {
      const next = new Set(prev);
      selectedIds.forEach((id) => next.add(id));
      return next;
    });
    setBulkSheetOpen(false);
    setStatusNote(`Updated ${selectedIds.length} row(s) in local UI state.`);
  };

  const handleSaveAll = () => {
    if (errorCount > 0) {
      setStatusNote(`Fix ${errorCount} invalid row(s) before applying.`);
      return;
    }
    const populatedRows = rows.filter((row) => row.rowStatus !== 'placeholder');
    onSaveAll?.(populatedRows);
    setRows((prev) =>
      prev.map((r) =>
        r.rowStatus === 'placeholder' ? r : { ...r, isNewDraft: false, rowStatus: 'saved' }
      )
    );
    setDirtyIds(new Set());
    setStatusNote(
      `Applied ${populatedRows.length} row(s) to temporary session state (UI-only; no SQLite persistence yet).`
    );
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderColor: colors.border,
        },
      ]}
    >
      <GridToolbar
        title={title}
        rowCount={rows.filter((r) => r.rowStatus !== 'placeholder').length}
        dirtyCount={dirtyIds.size}
        errorCount={errorCount}
        onAddRow={handleAddRow}
        onSaveAll={handleSaveAll}
        onUndo={handleUndoUnsaved}
        onOpenColumns={() => setColumnsSheetOpen(true)}
      />

      {statusNote ? (
        <View
          style={{
            backgroundColor: colors.primarySoft,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs + 2,
          }}
        >
          <AppText variant="caption" tone="primary">
            {statusNote}
          </AppText>
        </View>
      ) : null}

      <BulkActionBar
        selectedCount={selectedIds.length}
        onDuplicate={handleDuplicateSelected}
        onDelete={handleDeleteSelected}
        onFillDown={handleFillDown}
        onBulkEdit={
          selectColumns.length > 0
            ? () => {
                setBulkColumnKey(selectColumns[0].key);
                setBulkValue(selectColumns[0].options?.[0]?.value ?? '');
                setBulkSheetOpen(true);
              }
            : undefined
        }
        onClearSelection={() => setSelectedIds([])}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        style={styles.horizontalScroll}
        contentContainerStyle={styles.horizontalContent}
      >
        <View style={styles.tableColumn}>
          <GridHeader
            columns={visibleColumns}
            allSelected={rows.length > 0 && selectedIds.length === rows.length}
            onToggleSelectAll={handleToggleSelectAll}
          />
          {rows.map((row) => (
            <GridRow
              key={row.id}
              row={row}
              columns={visibleColumns}
              selected={selectedIds.includes(row.id)}
              errors={rowErrors[row.id]}
              onToggleSelect={() => handleToggleSelect(row.id)}
              onCellChange={(colKey, val) => handleCellChange(row.id, colKey, val)}
            />
          ))}
        </View>
      </ScrollView>

      <AppSheet
        visible={bulkSheetOpen}
        onClose={() => setBulkSheetOpen(false)}
        title="Bulk Edit Selected Rows"
        subtitle={`Updating ${selectedIds.length} selected row(s)`}
      >
        <View style={{ gap: spacing.md }}>
          <AppSelect
            label="Column"
            value={bulkColumnKey}
            options={selectColumns.map((c) => ({ label: c.title, value: c.key }))}
            onChange={(key) => {
              setBulkColumnKey(key);
              const col = selectColumns.find((c) => c.key === key);
              setBulkValue(col?.options?.[0]?.value ?? '');
            }}
          />
          <AppSelect
            label="New Value"
            value={bulkValue}
            options={selectColumns.find((c) => c.key === bulkColumnKey)?.options ?? []}
            onChange={setBulkValue}
          />
          <AppButton title="Apply to Selected" onPress={handleApplyBulkEdit} />
        </View>
      </AppSheet>

      <AppSheet
        visible={columnsSheetOpen}
        onClose={() => setColumnsSheetOpen(false)}
        title="Visible Columns"
        subtitle="Toggle columns shown in this sheet"
      >
        <View style={{ gap: spacing.md }}>
          {columns.map((col) => {
            const isVisible = !hiddenCols.has(col.key);
            return (
              <Checkbox
                key={col.key}
                checked={isVisible}
                label={col.title}
                onChange={(next) => {
                  setHiddenCols((prev) => {
                    const copy = new Set(prev);
                    if (next) copy.delete(col.key);
                    else if (visibleColumns.length > 1) copy.add(col.key);
                    return copy;
                  });
                }}
              />
            );
          })}
        </View>
      </AppSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    overflow: 'hidden',
    alignSelf: 'stretch',
  },
  horizontalScroll: {
    flexGrow: 0,
  },
  horizontalContent: {
    flexGrow: 0,
    alignItems: 'flex-start',
  },
  tableColumn: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
});
