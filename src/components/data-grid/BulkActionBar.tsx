import { ArrowDown, Copy, Edit3, Trash2, X } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppButton } from '../ui/AppButton';
import { AppText } from '../ui/AppText';
import { IconButton } from '../ui/IconButton';

export interface BulkActionBarProps {
  selectedCount: number;
  onDuplicate: () => void;
  onDelete: () => void;
  onBulkEdit?: () => void;
  onFillDown?: () => void;
  onClearSelection: () => void;
}

export function BulkActionBar({
  selectedCount,
  onDuplicate,
  onDelete,
  onBulkEdit,
  onFillDown,
  onClearSelection,
}: BulkActionBarProps) {
  const { colors, radii, spacing } = useTheme();

  if (selectedCount === 0) return null;

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.primarySoft,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          margin: spacing.sm,
          borderWidth: 1,
          borderColor: colors.primary,
        },
      ]}
    >
      <View style={styles.left}>
        <IconButton
          accessibilityLabel="Clear selection"
          size="sm"
          variant="ghost"
          onPress={onClearSelection}
          icon={<X size={16} color={colors.textPrimary} />}
        />
        <AppText variant="captionMedium" style={{ marginLeft: 4 }}>
          {selectedCount} selected
        </AppText>
      </View>

      <View style={[styles.actions, { gap: spacing.xs }]}>
        {onFillDown && selectedCount > 1 ? (
          <AppButton
            title="Fill Down"
            size="sm"
            variant="secondary"
            onPress={onFillDown}
            leftIcon={<ArrowDown size={13} color={colors.textPrimary} />}
          />
        ) : null}
        {onBulkEdit ? (
          <AppButton
            title="Bulk Edit"
            size="sm"
            variant="secondary"
            onPress={onBulkEdit}
            leftIcon={<Edit3 size={13} color={colors.textPrimary} />}
          />
        ) : null}
        <AppButton
          title="Duplicate"
          size="sm"
          variant="secondary"
          onPress={onDuplicate}
          leftIcon={<Copy size={13} color={colors.textPrimary} />}
        />
        <AppButton
          title="Delete"
          size="sm"
          variant="danger"
          onPress={onDelete}
          leftIcon={<Trash2 size={13} color={colors.danger} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});
