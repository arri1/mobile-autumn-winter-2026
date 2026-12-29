import { Pressable, StyleSheet, Text, View } from 'react-native';

import { localDemo } from '../api';
import CampusScreen from '../components/CampusScreen';
import Icon from '../components/Icon';
import { useAuthStore } from '../store/authStore';
import { usePostsStore } from '../store/postsStore';
import { student } from '../student';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';

function StorePreview() {
  const signedIn = useAuthStore((state) => Boolean(state.session));
  const count = usePostsStore((state) => state.posts.length);
  const firstTitle = usePostsStore((state) => state.posts[0]?.title);
  const loaded = usePostsStore((state) => state.loaded);
  const loading = usePostsStore((state) => state.loading);
  const failed = usePostsStore((state) => Boolean(state.error));
  const status = loading ? 'Загрузка…' : failed ? 'Ошибка загрузки' : loaded ? `Постов в ленте · ${count}` : 'Открой «Посты»';
  return (
    <View style={courseStyles.card}>
      <Text accessibilityRole="header" style={courseStyles.heading}>Состояние Zustand</Text>
      <View style={styles.storeRow}>
        <Text style={styles.storeName}>useAuthStore</Text>
        <Text style={courseStyles.label}>{signedIn ? 'Вход выполнен' : 'Нет сессии'}</Text>
      </View>
      <View style={styles.storeRow}>
        <Text style={styles.storeName}>usePostsStore</Text>
        <Text style={courseStyles.label}>{status}</Text>
      </View>
      {firstTitle && <Text numberOfLines={2} style={courseStyles.muted}>В начале ленты · {firstTitle}</Text>}
    </View>
  );
}

export default function ProfileScreen() {
  const email = useAuthStore((state) => state.session?.user.email);
  const logout = useAuthStore((state) => state.logout);
  const resetPosts = usePostsStore((state) => state.reset);
  return (
    <CampusScreen>
      <Text accessibilityRole="header" style={courseStyles.title}>Профиль</Text>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text aria-hidden style={styles.initials}>{student.initials}</Text>
        </View>
        <Text accessibilityRole="header" style={styles.name}>{student.name}</Text>
        <Text style={styles.group}>СВФУ · {student.group}</Text>
      </View>
      {localDemo && <StorePreview />}
      <View style={courseStyles.card}>
        <Text style={courseStyles.heading}>Учётная запись</Text>
        <Text selectable style={courseStyles.text}>{email}</Text>
        <Pressable accessibilityRole="button" onPress={() => {
          resetPosts();
          logout();
        }}>
          <Text style={courseStyles.link}>Выйти из аккаунта</Text>
        </Pressable>
      </View>
      <View style={[courseStyles.card, styles.course]}>
        <View style={styles.badge}>
          <Icon name="labs" color={colors.green} />
        </View>
        <View style={styles.courseCopy}>
          <Text style={courseStyles.heading}>Мобильная разработка</Text>
          <Text style={courseStyles.muted}>Учебный проект «Кампус СВФУ»</Text>
        </View>
      </View>
    </CampusScreen>
  );
}

const styles = StyleSheet.create({
  storeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between' },
  storeName: { ...courseStyles.label, color: colors.green, backgroundColor: colors.mint, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 9 },
  hero: { gap: 10, borderRadius: 26, backgroundColor: colors.forest, padding: 24 },
  avatar: { width: 62, height: 62, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint, marginBottom: 6 },
  initials: { color: colors.forest, fontSize: 23, fontWeight: '800' },
  name: { color: colors.paper, fontSize: 29, fontWeight: '800', letterSpacing: -0.8 },
  group: { color: colors.lightText, fontSize: 15, lineHeight: 21 },
  course: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint, borderRadius: 14 },
  courseCopy: { flex: 1, gap: 3 },
});
