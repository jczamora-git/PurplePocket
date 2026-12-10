import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FloatingActionButton, FloatingDock } from '../../src/components/layout';
import { useUIStore } from '../../src/stores/useUIStore';
import { useTheme } from '../../src/theme';

export default function TabsLayout() {
  const openQuickAddMenu = useUIStore((s) => s.openQuickAddMenu);
  const insets = useSafeAreaInsets();
  const { sizes, zIndex } = useTheme();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const dockBottom = Math.max(insets.bottom, 10) + 6;

  return (
    <View style={styles.container}>
      <Tabs
        tabBar={(props) => <FloatingDock {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="journal" options={{ title: 'Journal' }} />
        <Tabs.Screen name="money" options={{ title: 'Money' }} />
        <Tabs.Screen name="plans" options={{ title: 'Plans' }} />
        <Tabs.Screen name="insights" options={{ title: 'Insights' }} />
      </Tabs>

      {!keyboardVisible ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.fabWrap,
            {
              bottom: dockBottom + sizes.dockHeight + 12,
              zIndex: zIndex.fab,
            },
          ]}
        >
          <FloatingActionButton
            onPress={openQuickAddMenu}
            accessibilityLabel="Open quick add menu"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...(Platform.OS === 'web'
      ? {
          width: '100%',
          maxWidth: 520,
          alignSelf: 'center',
        }
      : null),
  },
  fabWrap: {
    position: 'absolute',
    right: 18,
  },
});
