import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "./src/store/authStore";
import { ActivityIndicator, View } from "react-native";

import WelcomeScreen from "./screens/WelcomeScreen";
import AboutUsScreen from "./screens/AboutUsScreen";
import CounterScreen from "./screens/CounterScreen";
import TextInputScreen from "./screens/TextInputScreen";
import UseEffectScreen from "./screens/UseEffectScreen";
import PostsScreen from "./screens/PostsScreen";
import PostViewScreen from "./screens/PostViewScreen";
import CreatePostScreen from "./screens/CreatePostScreen";
import EditPostScreen from "./screens/EditPostScreen";
import LoginScreen from "./screens/auth/LoginScreen";
import RegisterScreen from "./screens/auth/RegisterScreen";
import ChatScreen from "./screens/ChatScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="PostsList"
        component={PostsScreen}
        options={{ title: "Посты" }}
      />

      <Stack.Screen
        name="PostView"
        component={PostViewScreen}
        options={{ title: "Просмотр поста" }}
      />

      <Stack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={{ title: "Создание поста" }}
      />

      <Stack.Screen
        name="EditPost"
        component={EditPostScreen}
        options={{ title: "Редактирование поста" }}
      />
    </Stack.Navigator>
  );
}

function MainApp({ onLogout }: { onLogout: () => void }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          backgroundColor: "#fffdf7",
          borderTopWidth: 0,
          height: 100,
          paddingBottom: 40,
          padding: 15,
        },

        tabBarItemStyle: {
          borderWidth: 3,
          borderColor: "#111111",
          borderRadius: 12,
          marginHorizontal: 5,
        },

        tabBarActiveTintColor: "#111111",
        tabBarInactiveTintColor: "#111111",
      }}
    >
      <Tab.Screen
        name="Главная"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      >
        {(props) => <WelcomeScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>

      <Tab.Screen
        name="Счетчик"
        component={CounterScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flask" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Ввод текста"
        component={TextInputScreen}
        options={{
          title: "Ввод текста",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="text" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="UseEffect"
        component={UseEffectScreen}
        options={{
          title: "UseEffect",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="refresh" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Посты"
        component={PostsStack}
        options={{
          title: "Посты",
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="О нас"
        component={AboutUsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="information-circle" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ИИ-чат"
        component={ChatScreen}
        options={{
          title: "ИИ-чат",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const logout = useAuthStore((state) => state.logout);

  const [showRegister, setShowRegister] = useState(false);

  if (!hasHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {token ? (
        <MainApp onLogout={logout} />
      ) : showRegister ? (
        <RegisterScreen onBack={() => setShowRegister(false)} />
      ) : (
        <LoginScreen onRegister={() => setShowRegister(true)} />
      )}
    </NavigationContainer>
  );
}
