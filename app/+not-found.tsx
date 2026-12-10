import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppScreen } from '../src/components/layout';
import { AppButton, AppText } from '../src/components/ui';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <AppScreen>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.center}>
        <AppText variant="h2">Screen not found</AppText>
        <AppText variant="body" tone="muted" style={{ marginTop: 6, marginBottom: 18 }}>
          This route does not exist in PurplePocket.
        </AppText>
        <AppButton title="Go to Home" onPress={() => router.replace('/(tabs)')} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
