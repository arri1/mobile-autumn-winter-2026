import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { restoreSession, useAuthStore } from '../store/authStore';
import { colors } from '../theme';

export default function RootLayout() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const signedIn = useAuthStore((state) => Boolean(state.session));

  useEffect(() => { void restoreSession(); }, []);

  if (!hasHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator accessibilityLabel="Восстанавливаем сессию" color={colors.green} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" options={{ title: 'Кампус СВФУ' }} />
          <Stack.Screen name="kfen" options={{ title: 'Внутри КФЕН' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" options={{ title: 'Вход в Кампус СВФУ' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
