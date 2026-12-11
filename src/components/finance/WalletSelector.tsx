import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFinanceStore } from '../../stores/useFinanceStore';
import { useTheme } from '../../theme';
import { formatCurrency } from '../../utils/format';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { getWalletAppearance } from '../../utils/walletAppearance';
import { useSheetNavigator } from '../sheet/SheetContext';
import { SheetOptionRow } from '../sheet/SheetOptionRow';
import { AppText } from '../ui/AppText';
import { FilterChip } from '../ui/FilterChip';

export interface WalletSelectorProps {
  label?: string;
  selectedId: string | undefined;
  onSelect: (walletId: string) => void;
  excludeId?: string;
  includeArchived?: boolean;
}

export function WalletSelector({
  label = 'Wallet',
  selectedId,
  onSelect,
  excludeId,
  includeArchived = false,
}: WalletSelectorProps) {
  const wallets = useFinanceStore((s) => s.wallets);
  const currency = usePreferencesStore((s) => s.currency);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const sheetNav = useSheetNavigator();
  const { colors, radii, sizes, spacing } = useTheme();

  const visible = wallets.filter(
    (w) => (includeArchived || !w.archived) && (!excludeId || w.id !== excludeId)
  );
  const selectedWallet = wallets.find((w) => w.id === selectedId);

  if (sheetNav) {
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
              id: `wallet-pick-${label}`,
              title: label || 'Select Wallet',
              scrollable: visible.length > 6,
              render: () => (
                <View style={{ gap: spacing.xs }}>
                  {visible.map((w) => {
                    const { color: wColor, softBg, Icon } = getWalletAppearance(w);
                    return (
                      <SheetOptionRow
                        key={w.id}
                        title={w.name}
                        subtitle={`${w.institution ?? w.type.toUpperCase()} · ${formatCurrency(
                          w.balance,
                          { currency, hideBalance: hideBalances }
                        )}`}
                        leading={
                          <View
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: radii.pill,
                              backgroundColor: softBg,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Icon size={16} color={wColor} />
                          </View>
                        }
                        selected={w.id === selectedId}
                        onPress={() => {
                          onSelect(w.id);
                          sheetNav.pop();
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
            tone={selectedWallet ? 'primary' : 'subtle'}
            style={{ flex: 1 }}
            numberOfLines={1}
          >
            {selectedWallet ? selectedWallet.name : 'Select wallet'}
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
        {visible.map((w) => (
          <FilterChip
            key={w.id}
            label={w.name}
            selected={w.id === selectedId}
            onPress={() => onSelect(w.id)}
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
