import { isRunningInExpoGo } from 'expo';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, type Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator } from 'react-native';

import WelcomeScreen from './src/screens/WelcomeScreen';
import CounterScreen from './src/screens/CounterScreen';
import NameScreen from './src/screens/NameScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';
import PostFormScreen from './src/screens/PostFormScreen';
import ChatStubScreen from './src/screens/ChatStubScreen';
import AboutScreen from './src/screens/AboutScreen';
import AuthScreen from './src/screens/AuthScreen';
import { useAuthStore } from './src/store/authStore';
import { colors } from './src/theme';
import type { PostsStackParamList, TabParamList } from './src/navigation/types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<PostsStackParamList>();

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
  },
};

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof TabParamList, IconName> = {
  Home: 'home',
  Counter: 'add-circle',
  Name: 'create',
  Timer: 'timer',
  Posts: 'newspaper',
  Chat: 'chatbubbles',
  About: 'person',
};

// Стек внутри вкладки Posts: список → пост → форма создания/редактирования.
function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Посты' }} />
      <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Пост' }} />
      <Stack.Screen name="PostForm" component={PostFormScreen} options={{ title: 'Новый пост' }} />
    </Stack.Navigator>
  );
}

// Llama при импорте сразу ищет нативный модуль, в Expo Go от этого падало всё приложение.
// Поэтому ChatScreen подключаю через require и только в нативной сборке.
function getChatScreen() {
  if (isRunningInExpoGo()) return ChatStubScreen;
  return require('./src/screens/ChatScreen').default;
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, size, focused }) => {
          const base = TAB_ICONS[route.name];
          const name = (focused ? base : `${base}-outline`) as IconName;
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={WelcomeScreen} options={{ title: 'Главная' }} />
      <Tab.Screen name="Counter" component={CounterScreen} options={{ title: 'Счётчик' }} />
      <Tab.Screen name="Name" component={NameScreen} options={{ title: 'Имя' }} />
      <Tab.Screen name="Timer" component={TimerScreen} options={{ title: 'Эффекты' }} />
      <Tab.Screen
        name="Posts"
        component={PostsStack}
        options={{ title: 'Посты', headerShown: false }}
      />
      <Tab.Screen name="Chat" getComponent={getChatScreen} options={{ title: 'Чат' }} />
      <Tab.Screen name="About" component={AboutScreen} options={{ title: 'О себе' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  // пока токен читается из памяти, иначе на секунду мелькает экран входа
  if (!hasHydrated) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.accent} />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      {token ? <MainTabs /> : <AuthScreen />}
      <StatusBar style="dark" />
    </NavigationContainer>
  );
}
