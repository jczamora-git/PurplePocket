import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { SheetNavigatorContext, SheetStep } from './SheetContext';
import { SheetHeader } from './SheetHeader';

export interface AppSheetHostProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  scrollable?: boolean;
  isDirty?: boolean;
}

export function AppSheetHost({
  visible,
  onClose,
  title,
  subtitle,
  children,
  scrollable = true,
}: AppSheetHostProps) {
  const { colors, radii, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [stepStack, setStepStack] = useState<SheetStep[]>([]);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!visible) {
      setStepStack([]);
      setAndroidKeyboardHeight(0);
    }
  }, [visible]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setAndroidKeyboardHeight(e.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const push = useCallback((step: SheetStep) => {
    setStepStack((prev) => [...prev, step]);
  }, []);

  const pop = useCallback(() => {
    setStepStack((prev) => prev.slice(0, -1));
  }, []);

  const reset = useCallback(() => {
    setStepStack([]);
  }, []);

  const navValue = useMemo(
    () => ({
      canGoBack: stepStack.length > 0,
      stepCount: stepStack.length,
      push,
      pop,
      reset,
      close: onClose,
    }),
    [stepStack.length, push, pop, reset, onClose]
  );

  const activeSubStep = stepStack[stepStack.length - 1];
  const displayTitle = activeSubStep ? activeSubStep.title : title;
  const displaySubtitle = activeSubStep ? activeSubStep.subtitle : subtitle;
  const isScrollable = activeSubStep
    ? activeSubStep.scrollable ?? true
    : scrollable;

  // Smart adaptive maxHeight: never exceed safe area, fits short content tightly
  const maxSheetHeight = Math.max(
    220,
    windowHeight - insets.top - 24 - (Platform.OS === 'android' ? androidKeyboardHeight : 0)
  );

  const handleRequestClose = () => {
    if (stepStack.length > 0) {
      pop();
      return;
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <SheetNavigatorContext.Provider value={navValue}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel="Close sheet"
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.keyboardWrap,
              Platform.OS === 'android' && androidKeyboardHeight > 0
                ? { paddingBottom: androidKeyboardHeight }
                : null,
            ]}
          >
            <View
              style={[
                styles.sheet,
                {
                  backgroundColor: colors.surface,
                  borderTopLeftRadius: radii.xl,
                  borderTopRightRadius: radii.xl,
                  paddingBottom:
                    Platform.OS === 'android' && androidKeyboardHeight > 0
                      ? spacing.sm
                      : Math.max(insets.bottom, spacing.lg),
                  maxHeight: maxSheetHeight,
                  borderColor: colors.borderSubtle,
                  borderTopWidth: 1,
                },
              ]}
            >
              <View style={styles.handleWrap}>
                <View style={[styles.handle, { backgroundColor: colors.border }]} />
              </View>

              <SheetHeader
                title={displayTitle}
                subtitle={displaySubtitle}
                canGoBack={stepStack.length > 0}
                onBack={pop}
                onClose={onClose}
              />

              {/* Keep root children mounted so parent form state is preserved while sub-steps render */}
              <View style={activeSubStep ? styles.hidden : styles.visibleWrap}>
                {scrollable ? (
                  <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    contentContainerStyle={{
                      paddingHorizontal: spacing.lg,
                      paddingTop: spacing.md,
                      paddingBottom: spacing.sm,
                    }}
                  >
                    {children}
                  </ScrollView>
                ) : (
                  <View
                    style={{
                      paddingHorizontal: spacing.lg,
                      paddingTop: spacing.md,
                      paddingBottom: spacing.sm,
                    }}
                  >
                    {children}
                  </View>
                )}
              </View>

              {activeSubStep ? (
                <View style={styles.visibleWrap}>
                  {isScrollable ? (
                    <ScrollView
                      keyboardShouldPersistTaps="handled"
                      showsVerticalScrollIndicator={false}
                      bounces={false}
                      contentContainerStyle={{
                        paddingHorizontal: spacing.lg,
                        paddingTop: spacing.md,
                        paddingBottom: spacing.sm,
                      }}
                    >
                      {activeSubStep.render()}
                    </ScrollView>
                  ) : (
                    <View
                      style={{
                        paddingHorizontal: spacing.lg,
                        paddingTop: spacing.md,
                        paddingBottom: spacing.sm,
                      }}
                    >
                      {activeSubStep.render()}
                    </View>
                  )}
                </View>
              ) : null}
            </View>
          </KeyboardAvoidingView>
        </View>
      </SheetNavigatorContext.Provider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  keyboardWrap: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
  },
  hidden: {
    display: 'none',
  },
  visibleWrap: {
    flexShrink: 1,
  },
});
