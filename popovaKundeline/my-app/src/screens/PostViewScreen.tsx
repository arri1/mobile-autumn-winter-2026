// src/screens/PostViewScreen.tsx
import React from 'react';
import { StyleSheet, Text, View, Button, SafeAreaView, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePostsStore } from '../store/postsStore';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'PostView'>;

export default function PostViewScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Пост не найден</Text>
        <Button title="Назад" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.date}>{formatDate(post.created_at)}</Text>
        <Text style={styles.content}>{post.content}</Text>
        <View style={styles.buttonContainer}>
          <Button title="Назад" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  contentContainer: { padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333333', marginBottom: 8 },
  date: { fontSize: 12, color: '#999999', marginBottom: 20 },
  content: { fontSize: 16, color: '#444444', lineHeight: 24, marginBottom: 30 },
  buttonContainer: { marginTop: 10 },
  errorText: { fontSize: 16, color: '#ff0000', fontWeight: 'bold', marginBottom: 12 },
});
