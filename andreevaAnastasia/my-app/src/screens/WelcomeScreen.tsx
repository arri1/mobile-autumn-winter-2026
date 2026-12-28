import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { Routes } from '../../App';
import { useAuthStore } from '../store/authStore';
import { Platform, ScrollView , Alert, Pressable, StyleSheet, Text, View } from 'react-native';


export default function WelcomeScreen() {
  const navigation = useNavigation<NavigationProp<Routes>>();
  const name = useAuthStore(s => s.user?.name ?? '');
  const links = [
    ['Name', 'Приветствие', 'hand-left-outline'],
    ['Counter', 'Счётчик', 'add-circle-outline'],
    ['Timer', 'Таймер', 'timer-outline'],
    ['Posts', 'Посты', 'newspaper-outline'],
  ] as const;

  function start() {
    if (Platform.OS === 'web') navigation.navigate('Name');
    else Alert.alert('Поехали!', 'Начнём со знакомства?', [
      { text: 'Позже', style: 'cancel' },
      { text: 'Начать', onPress: () => navigation.navigate('Name') },
    ]);
  }
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{name.trim() ? 'Привет, ' + name.trim() + '!' : 'Добро пожаловать'}</Text>
      <Text style={styles.subtitle}>Анастасия Андреева · ФИИТ-23</Text>
      <Text style={styles.caption}>Мобильная разработка · СВФУ</Text>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        accessibilityRole="button" onPress={start}
      >
        <Text style={styles.buttonText}>Начать</Text>
      </Pressable>
      <View style={styles.links}>
        {links.map(([route, label, icon]) => (
          <Pressable key={route} accessibilityRole="button" accessibilityLabel={label}
            style={({ pressed }) => [styles.link, pressed && styles.buttonPressed]}
            onPress={() => navigation.navigate(route)}>
            <Ionicons name={icon} size={22} color="#111" />
            <Text style={styles.linkText}>{label}</Text>
            <Ionicons name="chevron-forward" size={17} color="#666" />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  links: { width: '100%', maxWidth: 420, gap: 10, marginTop: 24 },
  link: { backgroundColor: '#f4f4f5', flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14, borderRadius: 12 },
  linkText: { flex: 1, fontSize: 16, color: '#111', fontWeight: '600' },
  title: {
    textAlign: 'center', maxWidth: 460,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    color: '#111',
  },
  subtitle: {
    fontSize: 16,
    color: '#444',
    marginBottom: 4,
    textAlign: 'center',
  },
  caption: {
    fontSize: 14,
    color: '#888',
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#111',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
