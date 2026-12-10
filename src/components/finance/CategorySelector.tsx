import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { useTheme } from '../../theme';
import { TransactionType } from '../../types/finance';
import { useSheetNavigator } from '../sheet/SheetContext';
import { SheetOptionRow } from '../sheet/SheetOptionRow';
import { AppButton } from '../ui/AppButton';
import { AppText } from '../ui/AppText';
import { FilterChip } from '../ui/FilterChip';

export interface CategorySelectorProps {
  label?: string;
  typeFilter?: TransactionType;
  selectedId: string | undefined;
  selectedSubcategoryId?: string;
  onSelect: (categoryId: string) => void;
  onSelectSubcategory?: (subcategoryId: string | undefined) => void;
}

export function CategorySelector({
  label = 'Category',
  typeFilter,
  selectedId,
  selectedSubcategoryId,
  onSelect,
  onSelectSubcategory,
}: CategorySelectorProps) {
  const categories = useFinanceStore((s) => s.categories);
  const subcategories = useFinanceStore((s) => s.subcategories);
  const sheetNav = useSheetNavigator();
  const { colors, radii, sizes, spacing } = useTheme();

  const visible = typeFilter
    ? categories.filter((c) => c.type === typeFilter)
    : categories;

  const selectedCat = categories.find((c) => c.id === selectedId);
  const selectedSub = subcategories.find((s) => s.id === selectedSubcategoryId);

  if (sheetNav) {
    const displayValue = selectedCat
      ? selectedSub
        ? `${selectedCat.name} › ${selectedSub.name}`
        : selectedCat.name
      : 'Select category';

    return (
      <View>
        {label ? (
          <AppText variant="captionMedium" tone="muted" style={{ marginBottom: spacing.xs }}>
            {label}
          </AppText>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => {
            sheetNav.push({
              id: `cat-pick-${label}`,
              title: 'Select Category',
              scrollable: visible.length > 6,
              render: () => (
                <View style={{ gap: spacing.xs }}>
                  {visible.map((c) => {
                    const subs = subcategories.filter((s) => s.parentId === c.id);
                    return (
                      <SheetOptionRow
                        key={c.id}
                        title={c.name}
                        subtitle={
                          subs.length > 0 ? `${subs.length} subcategories` : undefined
                        }
                        selected={c.id === selectedId}
                        showChevron={subs.length > 0 && Boolean(onSelectSubcategory)}
                        onPress={() => {
                          onSelect(c.id);
                          if (subs.length > 0 && onSelectSubcategory) {
                            sheetNav.push({
                              id: `sub-pick-${c.id}`,
                              title: c.name,
                              subtitle: 'Choose subcategory (optional)',
                              scrollable: subs.length > 6,
                              render: () => (
                                <View style={{ gap: spacing.xs }}>
                                  {subs.map((sub) => (
                                    <SheetOptionRow
                                      key={sub.id}
                                      title={sub.name}
                                      selected={sub.id === selectedSubcategoryId}
                                      onPress={() => {
                                        onSelectSubcategory(sub.id);
                                        sheetNav.pop();
                                        sheetNav.pop();
                                      }}
                                    />
                                  ))}
                                  <AppButton
                                    title="Skip Subcategory"
                                    variant="ghost"
                                    onPress={() => {
                                      onSelectSubcategory(undefined);
                                      sheetNav.pop();
                                      sheetNav.pop();
                                    }}
                                  />
                                </View>
                              ),
                            });
                          } else {
                            sheetNav.pop();
                          }
                        }}
                      />
                    );
                  })}
                </View>
              ),
            });
          }}
          style={({ pressed }) => [
            styles.trigger,
            {
              minHeight: sizes.inputHeight,
              borderRadius: radii.md,
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
              borderWidth: 1,
              paddingHorizontal: spacing.md,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <AppText
            variant="body"
            tone={selectedCat ? 'primary' : 'subtle'}
            style={{ flex: 1 }}
            numberOfLines={1}
          >
            {displayValue}
          </AppText>
          <ChevronRight size={sizes.iconSm} color={colors.textMuted} />
        </Pressable>
      </View>
    );
  }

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
        {visible.map((c) => (
          <FilterChip
            key={c.id}
            label={c.name}
            selected={c.id === selectedId}
            onPress={() => onSelect(c.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
});
