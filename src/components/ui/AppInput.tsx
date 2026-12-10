import React from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function AppInput({
  label,
  error,
  hint,
  leftAdornment,
  rightAdornment,
  containerStyle,
  style,
  editable = true,
  ...rest
}: AppInputProps) {
  const { colors, radii, sizes, spacing, typography } = useTheme();

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText variant="captionMedium" tone="muted" style={{ marginBottom: spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputRow,
          {
            minHeight: sizes.inputHeight,
            borderRadius: radii.md,
            backgroundColor: colors.inputBg,
            borderColor: error ? colors.danger : colors.border,
            borderWidth: 1,
            paddingHorizontal: spacing.md,
            opacity: editable ? 1 : 0.6,
          },
        ]}
      >
        {leftAdornment ? <View style={{ marginRight: spacing.sm }}>{leftAdornment}</View> : null}
        <TextInput
          editable={editable}
          placeholderTextColor={colors.textSubtle}
          style={[
            typography.body,
            styles.input,
            { color: colors.textPrimary },
            style,
          ]}
          {...rest}
        />
        {rightAdornment ? <View style={{ marginLeft: spacing.sm }}>{rightAdornment}</View> : null}
      </View>
      {error ? (
        <AppText variant="caption" tone="expense" style={{ marginTop: spacing.xs }}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="subtle" style={{ marginTop: spacing.xs }}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
});
