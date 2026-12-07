import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="post" options={{ headerShown: true, title: 'Пост' }} />
        <Stack.Screen name="editor" options={{ headerShown: true, title: 'Редактор' }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
