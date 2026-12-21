import ChatScreen from './src/screens/ChatScreen';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { colors, fonts } from './src/theme';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import NameScreen from './src/screens/NameScreen';
import CounterScreen from './src/screens/CounterScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import AboutScreen from './src/screens/AboutScreen';

const Tab = createBottomTabNavigator();
const PostStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<
  string,
  { active: IoniconName; inactive: IoniconName }
> = {
  Welcome: { active: 'home', inactive: 'home-outline' },
  Name: { active: 'person', inactive: 'person-outline' },
  Counter: { active: 'calculator', inactive: 'calculator-outline' },
  Timer: { active: 'timer', inactive: 'timer-outline' },
  Posts: { active: 'newspaper', inactive: 'newspaper-outline' },
  Chat: { active: 'chatbubble', inactive: 'chatbubble-outline' },
  About: { active: 'information-circle', inactive: 'information-circle-outline' },
};

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.primary,
  },
};

const headerOptions = {
  headerStyle: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerShadowVisible: false,
  headerTitleAlign: 'left' as const,
  headerTitleStyle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.text,
  },
  headerTintColor: colors.text,
};

function PostsStackScreen() {
  return (
    <PostStack.Navigator
      screenOptions={{
        ...headerOptions,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <PostStack.Screen
        name="PostsList"
        component={PostsScreen}
        options={{ title: 'Посты' }}
      />
      <PostStack.Screen
        name="PostView"
        component={PostViewScreen}
        options={{ title: 'Пост' }}
      />
      <PostStack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={({ route }: any) => ({
          title: route.params?.post ? 'Редактирование' : 'Новый пост',
        })}
      />
    </PostStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 10,
        },
        tabBarIcon: ({ focused, color }) => {
          const icon = TAB_ICONS[route.name];
          return (
            <Ionicons
              name={focused ? icon.active : icon.inactive}
              size={20}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ title: 'Главная', tabBarLabel: 'Главная' }}
      />
      <Tab.Screen
        name="Name"
        component={NameScreen}
        options={{ title: 'Имя', tabBarLabel: 'Имя' }}
      />
      <Tab.Screen
        name="Counter"
        component={CounterScreen}
        options={{ title: 'Счётчик', tabBarLabel: 'Счётчик' }}
      />
      <Tab.Screen
        name="Timer"
        component={TimerScreen}
        options={{ title: 'Таймер', tabBarLabel: 'Таймер' }}
      />
      <Tab.Screen
        name="Posts"
        component={PostsStackScreen}
        options={{
          headerShown: false,
          title: 'Посты',
          tabBarLabel: 'Посты',
        }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: 'Чат', tabBarHideOnKeyboard: true }}
      />
      <Tab.Screen
        name="About"
        component={AboutScreen}
        options={{ title: 'О нас', tabBarLabel: 'О нас' }}
      />
    </Tab.Navigator>
  );
}

function AuthStackScreen() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function RootNavigator() {
  const { user } = useAuth();

  return user ? <MainTabs /> : <AuthStackScreen />;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    ...Ionicons.font,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loading}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
