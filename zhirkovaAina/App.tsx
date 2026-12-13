import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors } from './src/theme/colors';

// Экраны
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import CounterScreen from './src/screens/CounterScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import NameScreen from './src/screens/NameScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';
import PostFormScreen from './src/screens/PostFormScreen';
import AboutScreen from './src/screens/AboutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// 1. Стек авторизации (Login/Register)
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// 2. Стек постов (внутри табов)
function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Posts' }} />
      <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Пост' }} />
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

// 3. Главные вкладки
function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Counter"
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.background },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tab.Screen name="Counter" component={CounterScreen} options={{ title: 'Счётчик' }} />
      <Tab.Screen name="Welcome" component={WelcomeScreen} options={{ title: 'Welcome' }} />
      <Tab.Screen name="Name" component={NameScreen} options={{ title: 'Имя' }} />
      <Tab.Screen name="Timer" component={TimerScreen} options={{ title: 'Таймер' }} />
      <Tab.Screen name="Posts" component={PostsStack} options={{ title: 'Posts', headerShown: false }} />
      <Tab.Screen name="About" component={AboutScreen} options={{ title: 'О приложении' }} />
    </Tab.Navigator>
  );
}

// 4. Корневой компонент, который переключает стеки
function RootNavigator() {
  const { user } = useAuth();

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

// 5. Оборачиваем все в AuthProvider
export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}