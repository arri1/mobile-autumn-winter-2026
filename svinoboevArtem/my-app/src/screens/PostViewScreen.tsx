import { Alert, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { formatDate, isMine, reasonOf, unsignTitle } from '../api';
import type { PostsStackParamList } from '../navigation/types';
import { usePostsStore } from '../store/postsStore';
import { makeStyles, space, type } from '../theme';
import { Button, EmptyState, Screen, Section } from '../ui';

type Props = NativeStackScreenProps<PostsStackParamList, 'PostView'>;

// Один пост, берётся из стора по id. Спеки: SPECS/lab-post-view.md, SPECS/lab-posts-store.md
export default function PostViewScreen({ route, navigation }: Props) {
  const styles = useStyles();
  const { id } = route.params;
  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
  const removePost = usePostsStore((s) => s.removePost);

  function confirmDelete() {
    Alert.alert('Точно удалить?', 'Пост удалится насовсем.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          // пост пропадает из списка сразу, а если сервер отказал, стор вернёт его обратно
          navigation.goBack();
          removePost(id).catch((e) => Alert.alert('Пост не удалился', `Причина: ${reasonOf(e)}.`));
        },
      },
    ]);
  }

  if (!post) {
    return (
      <Screen>
        <EmptyState title="Пост не найден" action={{ label: 'Назад', onPress: navigation.goBack }} />
      </Screen>
    );
  }

  const mine = isMine(post);
  const edited = post.updated_at !== post.created_at;

  return (
    <Screen>
      <Section>
        <Text style={styles.title}>{mine ? unsignTitle(post.title) : post.title}</Text>
        <Text style={styles.date}>
          {formatDate(post.created_at)}
          {edited ? `, изменён ${formatDate(post.updated_at)}` : ''}
        </Text>
        <Text style={styles.content}>{post.content}</Text>
      </Section>
      {mine && (
        <View style={styles.actions}>
          <Button
            label="Изменить"
            variant="secondary"
            onPress={() => navigation.navigate('PostForm', { id: post.id })}
          />
          <Button label="Удалить" variant="destructive" onPress={confirmDelete} />
        </View>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  title: { ...type.heading, color: c.text },
  date: { ...type.small, color: c.textSecondary },
  content: { ...type.body, color: c.text },
  actions: { gap: space.md },
}));
