import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import CounterScreen from './src/screens/CounterScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import NameScreen from './src/screens/NameScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';
import PostFormScreen from './src/screens/PostFormScreen';
import AboutScreen from './src/screens/AboutScreen';
import { colors } from './src/theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="PostsList"
        component={PostsScreen}
        options={{ title: 'Posts' }}
      />
      <Stack.Screen
        name="PostView"
        component={PostViewScreen}
        options={{ title: 'Пост' }}
      />
      <Stack.Screen
        name="PostForm"
        component={PostFormScreen}
        options={({ route }: any) => ({
          title: route.params?.post ? 'Редактировать' : 'Новый пост',
        })}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        initialRouteName="Counter"
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: '700' },
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.background,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textSecondary,
        }}
      >
        <Tab.Screen name="Counter" component={CounterScreen} options={{ title: 'Счётчик' }} />
        <Tab.Screen name="Welcome" component={WelcomeScreen} options={{ title: 'Welcome' }} />
        <Tab.Screen name="Name" component={NameScreen} options={{ title: 'Имя' }} />
        <Tab.Screen name="Timer" component={TimerScreen} options={{ title: 'Таймер' }} />
        <Tab.Screen
          name="Posts"
          component={PostsStack}
          options={{ title: 'Posts', headerShown: false }}
        />
        <Tab.Screen name="About" component={AboutScreen} options={{ title: 'О приложении' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}