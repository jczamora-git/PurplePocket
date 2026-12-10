import React, { createContext, useContext } from 'react';

export interface SheetStep {
  id: string;
  title: string;
  subtitle?: string;
  scrollable?: boolean;
  render: () => React.ReactNode;
}

export interface SheetNavigatorContextValue {
  canGoBack: boolean;
  stepCount: number;
  push: (step: SheetStep) => void;
  pop: () => void;
  reset: () => void;
  close: () => void;
}

export const SheetNavigatorContext =
  createContext<SheetNavigatorContextValue | null>(null);

export function useSheetNavigator(): SheetNavigatorContextValue | null {
  return useContext(SheetNavigatorContext);
}
