import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

import WelcomeTab from './screens/WelcomeTab';
import CounterTab from './screens/CounterTab';
import NameTab from './screens/NameTab';
import TimerTab from './screens/TimerTab';
import FakeLoadTab from './screens/FakeLoadTab';
import PostsTab from './screens/PostsTab';
import PostViewTab from './screens/PostViewTab';
import PostFormTab from './screens/PostFormTab';
import AuthTab from './screens/AuthTab';
import ChatTab from './screens/ChatTab';
import PlaceholderTab from './screens/PlaceholderTab';
import { useAuthStore } from './store/authStore';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="PostsList" component={PostsTab} options={{ title: 'Posts' }} />
      <Stack.Screen name="PostView" component={PostViewTab} options={{ title: 'Пост' }} />
      <Stack.Screen name="PostCreate" component={PostFormTab} options={{ title: 'Новый пост' }} />
      <Stack.Screen name="PostEdit" component={PostFormTab} options={{ title: 'Редактировать' }} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Chat" component={ChatTab} />
      <Tab.Screen name="Home" component={WelcomeTab} />
      <Tab.Screen name="Labs" component={CounterTab} />
      <Tab.Screen name="Name" component={NameTab} />
      <Tab.Screen name="Timer" component={TimerTab} />
      <Tab.Screen name="Load" component={FakeLoadTab} />
      <Tab.Screen name="Auth" component={AuthTab} />
      <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
      <Tab.Screen name="About" component={PlaceholderTab} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Auth" component={AuthTab} options={{ title: 'Вход' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  if (!hasHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {token ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}