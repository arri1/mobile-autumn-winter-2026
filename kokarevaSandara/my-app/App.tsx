import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import 'web-streams-polyfill/polyfill';
import structuredClone from '@ungap/structured-clone';

if (!('structuredClone' in globalThis)) {
  (globalThis as any).structuredClone = structuredClone;
}

import WelcomeScreen from './screens/WelcomeScreen';
import PlaceholderScreen from './screens/PlaceholderScreen';
import CounterScreen from './screens/CounterScreen';
import TimerScreen from './screens/TimerScreen';
import PostsStack from './PostsStack';
import AuthScreen from './screens/AuthScreen';
import ChatScreen from './screens/Chat/ChatScreen';
import { useAuthStore } from './src/store/authStore';
import { usePostsStore } from './src/store/postsStore';
import { useSettingsStore } from './src/store/settingsStore';

const Tab = createBottomTabNavigator();

function MainTabs() {
  // Читаем тему через селектор
  const darkMode = useSettingsStore((state) => state.darkMode);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'home-outline';
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Labs') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'Counter') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'Timer') {
            iconName = focused ? 'timer' : 'timer-outline';
          } else if (route.name === 'Posts') {
            iconName = focused ? 'albums' : 'albums-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbox-ellipses' : 'chatbox-ellipses-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: darkMode ? '#9ca3af' : 'gray',
        // Стили нижней панели вкладок
        tabBarStyle: {
          backgroundColor: darkMode ? '#18181b' : '#ffffff',
          borderTopColor: darkMode ? '#27272a' : '#e4e4e7',
        },
        // Стили верхней шапки (Header)
        headerStyle: {
          backgroundColor: darkMode ? '#18181b' : '#ffffff',
        },
        headerTintColor: darkMode ? '#f4f4f5' : '#111111',
      })}
    >
      <Tab.Screen name="Home" component={WelcomeScreen} options={{ title: 'Профиль'}}/>
      <Tab.Screen name="Labs" component={PlaceholderScreen} options={{ title: 'Лабы'}}/>
      <Tab.Screen name="Counter" component={CounterScreen} options={{ title: 'Счётчик'}}/>
      <Tab.Screen name="Timer" component={TimerScreen} options={{ title: 'Таймер'}}/>
      <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
      <Tab.Screen name="Chat" component={ChatScreen} options={{ title: 'Чат'}}/>
    </Tab.Navigator>
  );
}

export default function App() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const darkMode = useSettingsStore((state) => state.darkMode);
  const fetchPosts = usePostsStore((state) => state.fetchPosts);

  // Подгружаем посты при старте, чтобы счётчик в профиле сразу был актуальным
  useEffect(() => {
    if (token) {
      void fetchPosts();
    }
  }, [token, fetchPosts]);

  if (!hasHydrated) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: darkMode ? '#121212' : '#ffffff',
        }}
      >
        <ActivityIndicator size="large" color="tomato" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={darkMode ? DarkTheme : DefaultTheme}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      {token ? <MainTabs /> : <AuthScreen />}
    </NavigationContainer>
  );
}
