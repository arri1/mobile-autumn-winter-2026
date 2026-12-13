import { StyleSheet, Text, View, Pressable } from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext'; // Добавлен импорт контекста

export default function AboutScreen() {
  // Достаем пользователя и функцию выхода из нашего AuthContext
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>О приложении</Text>
      <Text style={styles.subtitle}>Учебный проект курса мобильной разработки, СВФУ</Text>

      {/* Блок с информацией о текущем пользователе */}
      {user && (
        <View style={styles.userInfo}>
          <Text style={styles.userLabel}>Вы вошли как:</Text>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>
      )}

      {/* Кнопка выхода */}
      <Pressable style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutBtnText}>Выйти из аккаунта</Text>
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
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 40, // Добавил отступ, чтобы блок юзера не прилипал к тексту
  },
  userInfo: {
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 16,
    marginBottom: 32,
    width: '100%',
  },
  userLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  userEmail: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  logoutBtn: {
    backgroundColor: '#FF4C4C', // Красный цвет для кнопки выхода
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  logoutBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});