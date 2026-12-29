import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PostsScreen from './screens/PostsScreen';
import PostViewScreen from './screens/PostViewScreen';
import { useAppTheme } from './theme/useAppTheme';

export type PostsStackParamList = {
  PostsList: undefined;
  PostView: { id: number };
};

const Stack = createNativeStackNavigator<PostsStackParamList>();

export default function PostsStack() {
  const theme = useAppTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.headerBg },
        headerTintColor: theme.text,
        contentStyle: { backgroundColor: theme.bg },
      }}
    >
      <Stack.Screen
        name="PostsList"
        component={PostsScreen}
        options={{ title: 'Посты' }}
      />
      <Stack.Screen
        name="PostView"
        component={PostViewScreen}
        options={{ title: 'Пост' }}
      />
    </Stack.Navigator>
  );
}
