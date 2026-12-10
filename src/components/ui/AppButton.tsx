import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export function AppButton({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  accessibilityLabel,
  ...rest
}: AppButtonProps) {
  const { colors, radii, sizes, spacing } = useTheme();
  const isDisabled = disabled || loading;

  const height =
    size === 'sm' ? sizes.buttonSm : size === 'lg' ? sizes.buttonLg : sizes.buttonMd;

  const palette = {
    primary: {
      bg: colors.primary,
      bgPressed: colors.primaryPressed,
      text: colors.primaryTextOnBrand,
      border: 'transparent',
    },
    secondary: {
      bg: colors.primarySoft,
      bgPressed: colors.border,
      text: colors.textPrimary,
      border: 'transparent',
    },
    outline: {
      bg: 'transparent',
      bgPressed: colors.surfaceSubtle,
      text: colors.textPrimary,
      border: colors.border,
    },
    ghost: {
      bg: 'transparent',
      bgPressed: colors.surfaceSubtle,
      text: colors.textPrimary,
      border: 'transparent',
    },
    danger: {
      bg: colors.dangerSoft,
      bgPressed: colors.expenseSoft,
      text: colors.danger,
      border: 'transparent',
    },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          borderRadius: radii.md,
          paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
          backgroundColor: pressed ? palette.bgPressed : palette.bg,
          borderColor: palette.border,
          borderWidth: variant === 'outline' ? 1 : 0,
          opacity: isDisabled ? 0.52 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={{ marginRight: spacing.xs }}>{leftIcon}</View> : null}
          <AppText
            variant={size === 'sm' ? 'captionMedium' : 'bodySemiBold'}
            style={{ color: palette.text }}
          >
            {title}
          </AppText>
          {rightIcon ? <View style={{ marginLeft: spacing.xs }}>{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
