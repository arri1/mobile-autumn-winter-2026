import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme';

function Routes() {
  const token = useAuthStore(s => s.token);
  return (
    <Stack screenOptions={{ headerShown: false, headerTintColor: colors.primary,
      headerTitleStyle: { color: colors.text }, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
      </Stack.Protected>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="post" options={{ headerShown: true, title: 'Пост' }} />
        <Stack.Screen name="editor" options={{ headerShown: true, title: 'Редактор' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const ready = useAuthStore(s => s.hasHydrated);
  const notice = useAuthStore(s => s.notice);
  useEffect(() => { void useAuthStore.persist.rehydrate(); }, []);
  if (!ready) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  return (
    <View style={{ flex: 1 }}>
      {!!notice && <Text style={{ textAlign: 'center', paddingTop: 44 }}>{notice}</Text>}
      <Routes />
      <StatusBar style="dark" />
    </View>
  );
}
