import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';

export interface KeyboardAwareFormProps {
  children: React.ReactNode;
  contentContainerStyle?: ViewStyle;
}

export function KeyboardAwareForm({
  children,
  contentContainerStyle,
}: KeyboardAwareFormProps) {
  const { spacing } = useTheme();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          { gap: spacing.md, paddingBottom: spacing.xxl },
          contentContainerStyle,
        ]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
