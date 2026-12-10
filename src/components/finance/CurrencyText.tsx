import React from 'react';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { CurrencyCode } from '../../types/finance';
import { formatCurrency } from '../../utils/format';
import { AppText, AppTextProps, TextTone } from '../ui/AppText';

export interface CurrencyTextProps extends Omit<AppTextProps, 'children'> {
  amount: number;
  currency?: CurrencyCode;
  showSign?: boolean;
  compact?: boolean;
  respectPrivacy?: boolean;
  toneBySign?: boolean;
}

export function CurrencyText({
  amount,
  currency,
  showSign = false,
  compact = false,
  respectPrivacy = true,
  toneBySign = false,
  tone,
  variant = 'mono',
  ...rest
}: CurrencyTextProps) {
  const prefCurrency = usePreferencesStore((s) => s.currency);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);

  const resolvedTone: TextTone =
    tone ??
    (toneBySign
      ? amount > 0
        ? 'income'
        : amount < 0
        ? 'expense'
        : 'primary'
      : 'primary');

  const formatted = formatCurrency(amount, {
    currency: currency ?? prefCurrency,
    hideBalance: respectPrivacy && hideBalances,
    showSign,
    compact,
  });

  return (
    <AppText
      variant={variant}
      tone={resolvedTone}
      numberOfLines={1}
      ellipsizeMode="tail"
      {...rest}
    >
      {formatted}
    </AppText>
  );
}
