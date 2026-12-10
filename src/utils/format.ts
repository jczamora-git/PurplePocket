import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { CurrencyCode, DateFormatPreference } from '../types/finance';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  PHP: '₱',
  USD: '$',
  EUR: '€',
  JPY: '¥',
  SGD: 'S$',
};

export function getCurrencySymbol(currency: CurrencyCode = 'PHP'): string {
  return CURRENCY_SYMBOLS[currency] ?? '₱';
}

export function formatCurrency(
  amount: number,
  options?: {
    currency?: CurrencyCode;
    hideBalance?: boolean;
    showSign?: boolean;
    compact?: boolean;
  }
): string {
  const {
    currency = 'PHP',
    hideBalance = false,
    showSign = false,
    compact = false,
  } = options ?? {};

  const symbol = getCurrencySymbol(currency);
  if (hideBalance) {
    return `${symbol}••••`;
  }

  const absValue = Math.abs(amount);
  const sign = amount < 0 ? '-' : showSign && amount > 0 ? '+' : '';

  if (compact && absValue >= 1000) {
    const formatted =
      absValue >= 1_000_000
        ? `${(absValue / 1_000_000).toFixed(1)}M`
        : `${(absValue / 1000).toFixed(1)}k`;
    return `${sign}${symbol}${formatted}`;
  }

  const decimals = currency === 'JPY' ? 0 : 2;
  const formattedNumber = absValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return `${sign}${symbol}${formattedNumber}`;
}

export function formatDisplayDate(
  dateStr: string | undefined,
  pattern: DateFormatPreference = 'MMM d, yyyy'
): string {
  if (!dateStr) return 'Flexible date';
  try {
    const parsed = parseISO(dateStr);
    return format(parsed, pattern);
  } catch {
    return dateStr;
  }
}

export function formatGroupDateHeader(
  dateStr: string,
  pattern: DateFormatPreference = 'MMM d, yyyy'
): string {
  try {
    const parsed = parseISO(dateStr);
    if (isToday(parsed)) return 'Today';
    if (isYesterday(parsed)) return 'Yesterday';
    return format(parsed, pattern);
  } catch {
    return dateStr;
  }
}
