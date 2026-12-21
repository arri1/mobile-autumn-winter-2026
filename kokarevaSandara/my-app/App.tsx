import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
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
import { AuthProvider, useAuth } from './src/context/AuthContext';
import ChatScreen from './screens/Chat/ChatScreen';

const Tab = createBottomTabNavigator();

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="tomato" />
      </View>
    );
  }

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
          } else if (route.name === 'Login') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbox-ellipses' : 'chatbox-ellipses-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Home" component={WelcomeScreen} />
      <Tab.Screen name="Labs" component={PlaceholderScreen} />
      <Tab.Screen name="Counter" component={CounterScreen} />
      <Tab.Screen name="Timer" component={TimerScreen} />
      <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
      <Tab.Screen name="Chat" component={ChatScreen} />

      {/* Показываем вкладку Login только если пользователь НЕ авторизован */}
      {!isAuthenticated && (
        <Tab.Screen
          name="Login"
          component={AuthScreen}
          options={{ title: 'Account' }}
        />
      )}
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
