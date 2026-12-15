import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider, useSession } from '../session';
import { colors } from '../theme';

function Routes() {
  const { session } = useSession();
  return (
    <Stack screenOptions={{ headerShown: false, headerTintColor: colors.primary,
      headerTitleStyle: { color: colors.text }, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
      </Stack.Protected>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="post" options={{ headerShown: true, title: 'Пост' }} />
        <Stack.Screen name="editor" options={{ headerShown: true, title: 'Редактор' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <Routes />
      <StatusBar style="dark" />
    </SessionProvider>
  );
}
