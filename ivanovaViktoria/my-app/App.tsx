import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from './screens/WelcomeScreen';
import PlaceholderScreen from './screens/PlaceholderScreen';
import CounterScreen from './screens/CounterScreen';
import UseeffectScreen from './screens/UseeffectScreen';
import PostsScreen from './screens/PostsScreen';
import PostviewScreen from './screens/PostviewScreen';
import CreatePostScreen from './screens/CreatePostScreen';
import EditPostScreen from './screens/EditPostScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="PostsList"
        component={PostsScreen}
        options={{ title: 'Посты' }}
      />

      <Stack.Screen
        name="PostView"
        component={PostviewScreen}
        options={{ title: 'Пост' }}
      />

      <Stack.Screen
        name="EditPost"
        component={EditPostScreen}
        options={{ title: 'Редактировать' }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen
          name="Home"
          component={WelcomeScreen}
          options={{ title: 'Главная' }}
        />

        <Tab.Screen
          name="Counter"
          component={CounterScreen}
          options={{ title: 'Счетчик' }}
        />

        <Tab.Screen
          name="About"
          component={PlaceholderScreen}
          options={{ title: 'О нас' }}
        />

        <Tab.Screen
          name="Effect"
          component={UseeffectScreen}
          options={{ title: 'Загрузка' }}
        />

        <Tab.Screen
          name="Posts"
          component={PostsStack}
          options={{
            title: 'Посты',
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Create"
          component={CreatePostScreen}
          options={{ title: 'Создать' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}