import { AlertCircle } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load this section right now.',
  onRetry,
}: ErrorStateProps) {
  const { colors, radii, spacing } = useTheme();

  return (
    <View style={[styles.container, { padding: spacing.xxl }]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.expenseSoft,
            borderRadius: radii.pill,
            marginBottom: spacing.md,
          },
        ]}
      >
        <AlertCircle size={24} color={colors.expense} />
      </View>
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      <AppText
        variant="body"
        tone="muted"
        align="center"
        style={{ marginTop: spacing.xs, maxWidth: 280 }}
      >
        {message}
      </AppText>
      {onRetry ? (
        <AppButton
          title="Try Again"
          variant="outline"
          size="sm"
          onPress={onRetry}
          style={{ marginTop: spacing.lg }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
