import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppButton } from './AppButton';
import { AppModal } from './AppModal';
import { AppText } from './AppText';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { spacing } = useTheme();

  return (
    <AppModal visible={visible} onClose={onCancel} title={title}>
      <AppText variant="body" tone="muted" style={{ marginBottom: spacing.xl }}>
        {message}
      </AppText>
      <View style={[styles.actions, { gap: spacing.sm }]}>
        <AppButton
          title={cancelLabel}
          variant="ghost"
          onPress={onCancel}
          style={{ flex: 1 }}
        />
        <AppButton
          title={confirmLabel}
          variant={destructive ? 'danger' : 'primary'}
          onPress={onConfirm}
          style={{ flex: 1 }}
        />
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
