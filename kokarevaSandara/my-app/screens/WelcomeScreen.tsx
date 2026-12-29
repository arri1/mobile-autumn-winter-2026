import { View, Text, Pressable, StyleSheet, Alert, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../src/store/authStore';
import { usePostsStore } from '../src/store/postsStore';
import { useAppTheme } from '../theme/useAppTheme';
import {useSettingsStore} from '../src/store/settingsStore';

type RootTabParamList = {
  Home: undefined;
  Labs: undefined;
  Counter: undefined;
  Timer: undefined;
  Posts: undefined;
  Chat: undefined;
};

export default function WelcomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const theme = useAppTheme();
  const toggleDarkMode = useSettingsStore((state) => state.toggleDarkMode);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  // Производное значение через селектор (считает посты пользователя, загруженные в стор)
  const myPostsCount = usePostsStore(
    (state) =>
      state.posts.filter(
        (post) =>
          (user && (post as any).user_id === user.id) ||
          state.myLocalIds.includes(post.id)
      ).length
  );

  const handleLogout = () => {
    Alert.alert('Выход из аккаунта', 'Вы уверены, что хотите выйти?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Выйти', style: 'destructive', onPress: () => logout() },
    ]);
  };
  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.title, { color: theme.text }]}>Добро пожаловать!</Text>

      <View style={[styles.profileCard, { backgroundColor: theme.card }]}>
        <Text style={[styles.label, { color: theme.subtext }]}>Текущий аккаунт</Text>
        <Text style={[styles.email, { color: theme.text }]}>{user?.email}</Text>
        {user?.id !== undefined && (
          <Text style={[styles.idText, { color: theme.subtext }]}>
            ID пользователя: {user.id}
          </Text>
        )}

        <View style={styles.statsBadge}>
          <Text style={[styles.statsText, { color: theme.text }]}>
            Моих постов: {myPostsCount}
          </Text>
        </View>
      </View>

      {/* Переключатель тёмной темы */}
      <View style={[styles.settingRow, { backgroundColor: theme.card }]}>
        <Text style={[styles.settingLabel, { color: theme.text }]}>Тёмная тема</Text>
        <Switch value={theme.darkMode} onValueChange={toggleDarkMode} />
      </View>

      <Pressable
        style={[styles.button, { backgroundColor: theme.btnBg }]}
        onPress={() => navigation.navigate('Posts')}
      >
        <Text style={[styles.buttonText, { color: theme.btnText }]}>
          Перейти к постам
        </Text>
      </Pressable>

      <Pressable
        style={[styles.button, { backgroundColor: theme.dangerBg }]}
        onPress={handleLogout}
      >
        <Text style={[styles.logoutText, { color: theme.dangerText }]}>Выйти из аккаунта</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  profileCard: {
    width: '100%',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    marginBottom: 4,
  },
  email: {
    fontSize: 18,
    fontWeight: '700',
  },
  idText: {
    fontSize: 12,
    marginTop: 6,
  },
  statsBadge: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(128,128,128,0.15)',
  },
  statsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  settingRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  buttonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#fee2e2',
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 16,
  },
});
