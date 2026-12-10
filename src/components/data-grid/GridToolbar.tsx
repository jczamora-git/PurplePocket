import { AlertTriangle, Check, Columns, Plus, RotateCcw } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppButton } from '../ui/AppButton';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';

export interface GridToolbarProps {
  title?: string;
  rowCount: number;
  dirtyCount: number;
  errorCount: number;
  onAddRow: () => void;
  onSaveAll: () => void;
  onUndo?: () => void;
  onOpenColumns?: () => void;
}

export function GridToolbar({
  title = 'Sheet Editor',
  rowCount,
  dirtyCount,
  errorCount,
  onAddRow,
  onSaveAll,
  onUndo,
  onOpenColumns,
}: GridToolbarProps) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          backgroundColor: colors.surface,
          borderBottomColor: colors.divider,
        },
      ]}
    >
      <View style={{ flex: 1, minWidth: 140 }}>
        <AppText variant="bodySemiBold" numberOfLines={1}>
          {title}
        </AppText>
        <View style={styles.metaRow}>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {rowCount} rows · {dirtyCount} unsaved
          </AppText>
          {errorCount > 0 ? (
            <View style={[styles.errBadge, { marginLeft: spacing.sm }]}>
              <AlertTriangle size={12} color={colors.expense} />
              <AppText variant="caption" tone="expense" style={{ marginLeft: 3 }}>
                {errorCount} invalid
              </AppText>
            </View>
          ) : null}
        </View>
      </View>

      <View style={[styles.actions, { gap: spacing.xs }]}>
        {onOpenColumns ? (
          <IconButton
            accessibilityLabel="Configure columns"
            size="sm"
            variant="subtle"
            onPress={onOpenColumns}
            icon={<Columns size={15} color={colors.textPrimary} />}
          />
        ) : null}
        {onUndo && dirtyCount > 0 ? (
          <IconButton
            accessibilityLabel="Undo unsaved changes"
            size="sm"
            variant="subtle"
            onPress={onUndo}
            icon={<RotateCcw size={15} color={colors.textPrimary} />}
          />
        ) : null}
        <AppButton
          title="Row"
          size="sm"
          variant="secondary"
          onPress={onAddRow}
          leftIcon={<Plus size={14} color={colors.textPrimary} />}
        />
        <AppButton
          title="Save All"
          size="sm"
          variant="primary"
          disabled={dirtyCount === 0}
          onPress={onSaveAll}
          leftIcon={<Check size={14} color={colors.primaryTextOnBrand} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    flexWrap: 'wrap',
  },
  errBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
