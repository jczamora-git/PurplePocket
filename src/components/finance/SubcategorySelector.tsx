import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';
import { FilterChip } from '../ui/FilterChip';

export interface SubcategorySelectorProps {
  label?: string;
  categoryId: string | undefined;
  selectedId: string | undefined;
  onSelect: (subcategoryId: string | undefined) => void;
}

export function SubcategorySelector({
  label = 'Subcategory (Optional)',
  categoryId,
  selectedId,
  onSelect,
}: SubcategorySelectorProps) {
  const subcategories = useFinanceStore((s) => s.subcategories);
  const { spacing } = useTheme();

  const visible = categoryId
    ? subcategories.filter((s) => s.parentId === categoryId)
    : [];

  if (visible.length === 0) return null;

  return (
    <View>
      {label ? (
        <AppText variant="captionMedium" tone="muted" style={{ marginBottom: spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {visible.map((sub) => {
          const active = sub.id === selectedId;
          return (
            <FilterChip
              key={sub.id}
              label={sub.name}
              selected={active}
              onPress={() => onSelect(active ? undefined : sub.id)}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
});
