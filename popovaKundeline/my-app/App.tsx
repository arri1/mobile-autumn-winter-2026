import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from './src/store/authStore';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

import CounterScreen from "./src/screens/CounterScreen";
import WelcomeScreen from './src/screens/WelcomeScreen';
import AboutScreen from './src/screens/AboutScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';
import PostFormScreen from './src/screens/PostFormScreen'

import { Ionicons } from "@expo/vector-icons";

// 1. Описываем типы для навигации постов и экспортируем их
export type RootStackParamList = {
  PostsList: undefined; // Экран списка постов параметров не принимает
  PostView: { id: number }; // Экран просмотра требует обязательный id поста
  PostForm: { id?: number } | undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

const Tab = createBottomTabNavigator();
// Передаем типы в навигатор стека
const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();


// 2. Внутренний Стек-навигатор для вкладки "Посты"
function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="PostsList" 
        component={PostsScreen} 
        options={{ title: 'Все посты' }} 
      />
      <Stack.Screen 
        name="PostView" 
        component={PostViewScreen} 
        options={{ title: 'Просмотр поста' }} 
      />
      <Stack.Screen 
        name="PostForm" 
        component={PostFormScreen} 
        options={({ route }) => ({
          title: route.params?.id ? 'Редактирование' : 'Новый пост',
        })}
      />
    </Stack.Navigator>
  );
}

function AuthStackScreen() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#0f7378' }}>
      <Tab.Screen
        name="Home"
        component={WelcomeScreen}
        options={{
          title: 'Главная',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Counter"
        component={CounterScreen}
        options={{
          title: 'Счётчик',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Timer"
        component={TimerScreen}
        options={{
          title: 'Таймер',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="PostsTab"
        component={PostsStack}
        options={{
          title: 'Посты',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="newspaper-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="About"
        component={AboutScreen}
        options={{
          title: 'Обо мне',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}


export default function App() {
  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  if (!hasHydrated) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0f7378" />;
  }
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      {token ? <MainTabs /> : <AuthStackScreen />}
    </NavigationContainer>
  );
}
