import React from 'react';
import { AppSheetHost, AppSheetHostProps } from '../sheet/AppSheetHost';

export type AppSheetProps = Omit<AppSheetHostProps, 'isDirty'> & {
  maxHeightRatio?: number;
};

export function AppSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  scrollable = true,
}: AppSheetProps) {
  return (
    <AppSheetHost
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      scrollable={scrollable}
    >
      {children}
    </AppSheetHost>
  );
}
