import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../store/authStore';

export function AboutScreen() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.logout);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setSigningOut(true);
    setError(null);
    try {
      await signOut();
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Не удалось завершить сеанс');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>M</Text></View>
        <Text style={styles.eyebrow}>О ПРОЕКТЕ</Text>
        <Text style={styles.title}>Мобильная разработка</Text>
        <Text style={styles.description}>
          Учебное приложение курса по созданию мобильных приложений на React Native и Expo.
        </Text>
        <View style={styles.divider} />
        <Text style={styles.stackLabel}>ТЕКУЩИЙ АККАУНТ</Text>
        <Text style={styles.accountEmail}>{user?.email}</Text>
        {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={signingOut}
          onPress={() => void handleSignOut()}
          style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}
        >
          {signingOut ? <ActivityIndicator color="#a13e35" /> : <Text style={styles.signOutText}>Выйти из аккаунта</Text>}
        </Pressable>
        <View style={styles.divider} />
        <Text style={styles.stackLabel}>ТЕХНОЛОГИИ</Text>
        <View style={styles.tags}>
          <Text style={styles.tag}>React Native</Text>
          <Text style={styles.tag}>Expo</Text>
          <Text style={styles.tag}>TypeScript</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f5ee', padding: 24 },
  card: { width: '100%', maxWidth: 380, borderRadius: 26, backgroundColor: '#fffefa', padding: 26, borderWidth: 1, borderColor: '#e9e7df' },
  brandMark: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#176b57', alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  brandMarkText: { color: '#fffefa', fontSize: 24, fontWeight: '800' },
  eyebrow: { color: '#176b57', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 10 },
  title: { color: '#202b26', fontSize: 24, fontWeight: '800', lineHeight: 30, marginBottom: 12 },
  description: { color: '#68716b', fontSize: 15, lineHeight: 23 },
  divider: { height: 1, backgroundColor: '#e9e7df', marginVertical: 18 },
  stackLabel: { color: '#8a908a', fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 9 },
  accountEmail: { color: '#202b26', fontSize: 15, fontWeight: '600' },
  error: { color: '#a13e35', fontSize: 13, lineHeight: 19, marginTop: 10 },
  signOutButton: { minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#fffefa', borderWidth: 1, borderColor: '#dfb9b4', marginTop: 14 },
  signOutText: { color: '#a13e35', fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.72 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { overflow: 'hidden', borderRadius: 12, backgroundColor: '#eaf1e9', color: '#176b57', fontSize: 12, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 8 },
});