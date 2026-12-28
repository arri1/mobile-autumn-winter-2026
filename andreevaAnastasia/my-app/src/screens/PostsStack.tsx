import EditorScreen from './EditorScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PostsScreen from './PostsScreen';
import PostViewScreen from './PostViewScreen';

export type PostsStackParamList = {
  PostsList: undefined;
  Editor: { id: number } | undefined;
  PostView: { id: number };
};

const Stack = createNativeStackNavigator<PostsStackParamList>();

export default function PostsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
      <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Посты' }} />
      <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Пост' }} />
      <Stack.Screen name="Editor" component={EditorScreen} options={({ route }) => ({
        title: route.params?.id ? 'Редактирование' : 'Новый пост',
      })} />
    </Stack.Navigator>
  );
}
