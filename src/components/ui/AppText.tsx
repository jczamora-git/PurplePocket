import React from 'react';
import { Platform, Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../../theme';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyMedium'
  | 'bodySemiBold'
  | 'caption'
  | 'captionMedium'
  | 'label'
  | 'mono';

export type TextTone =
  | 'primary'
  | 'muted'
  | 'subtle'
  | 'brand'
  | 'income'
  | 'expense'
  | 'transfer'
  | 'warning'
  | 'onBrand';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
}

export function AppText({
  variant = 'body',
  tone = 'primary',
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors, typography } = useTheme();

  const toneColor: Record<TextTone, string> = {
    primary: colors.textPrimary,
    muted: colors.textMuted,
    subtle: colors.textSubtle,
    brand: colors.primary,
    income: colors.income,
    expense: colors.expense,
    transfer: colors.transfer,
    warning: colors.warning,
    onBrand: colors.primaryTextOnBrand,
  };

  const platformFontStyle: TextStyle | null =
    Platform.OS === 'web'
      ? {
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif',
        }
      : Platform.OS === 'android'
      ? {
          includeFontPadding: false,
        }
      : null;

  return (
    <Text
      style={[
        typography[variant],
        platformFontStyle,
        { color: toneColor[tone] },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
