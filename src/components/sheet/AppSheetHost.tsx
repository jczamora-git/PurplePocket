import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  const backdropRef = useRef<React.ComponentRef<typeof View>>(null);

  const [stepStack, setStepStack] = useState<SheetStep[]>([]);
  const [androidKeyboardPad, setAndroidKeyboardPad] = useState(0);
  const [androidMaxHeight, setAndroidMaxHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!visible) {
      setStepStack([]);
      setAndroidKeyboardPad(0);
      setAndroidMaxHeight(null);
    }
  }, [visible]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      const keyboardTopY = e.endCoordinates?.screenY;
      const keyboardHeight = e.endCoordinates?.height ?? 0;

      if (backdropRef.current && typeof keyboardTopY === 'number' && keyboardTopY > 0) {
        backdropRef.current.measureInWindow((_x, y, _w, h) => {
          const backdropBottom = y + h;
          const overlap = Math.max(0, Math.round(backdropBottom - keyboardTopY));
          const usableHeight = Math.max(240, Math.round(keyboardTopY - insets.top - 16));
          setAndroidKeyboardPad(overlap);
          setAndroidMaxHeight(usableHeight);
        });
      } else if (keyboardHeight > 0) {
        setAndroidKeyboardPad(keyboardHeight);
        setAndroidMaxHeight(
          Math.max(240, windowHeight - keyboardHeight - insets.top - 16)
        );
      }
    });

    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardPad(0);
      setAndroidMaxHeight(null);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [insets.top, windowHeight]);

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

  const defaultMaxHeight = Math.max(260, windowHeight - insets.top - 24);
  const maxSheetHeight =
    Platform.OS === 'android' && androidMaxHeight !== null
      ? androidMaxHeight
      : defaultMaxHeight;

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
        <View
          ref={backdropRef}
          collapsable={false}
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel="Close sheet"
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.keyboardWrap,
              Platform.OS === 'android' && androidKeyboardPad > 0
                ? { paddingBottom: androidKeyboardPad }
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
                    Platform.OS === 'android' && androidKeyboardPad > 0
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
                    style={styles.scroll}
                    contentContainerStyle={{
                      paddingHorizontal: spacing.lg,
                      paddingTop: spacing.md,
                      paddingBottom: spacing.md,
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
                      style={styles.scroll}
                      contentContainerStyle={{
                        paddingHorizontal: spacing.lg,
                        paddingTop: spacing.md,
                        paddingBottom: spacing.md,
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
  scroll: {
    flexShrink: 1,
  },
});
