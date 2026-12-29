import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator } from 'react-native';
import { useAuthStore } from './src/store/authStore';
import AuthScreen from './src/screens/AuthScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import CounterScreen from './src/screens/CounterScreen';
import NameScreen from './src/screens/NameScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsStack from './src/screens/PostsStack';
import ChatScreen from './src/screens/ChatScreen';
import AboutScreen from './src/screens/AboutScreen';

const tabs = [
  ['Home', 'Главная', 'home', WelcomeScreen],
  ['Counter', 'Счётчик', 'add-circle', CounterScreen],
  ['Name', 'Имя', 'person', NameScreen],
  ['Timer', 'Таймер', 'timer', TimerScreen],
  ['Posts', 'Посты', 'newspaper', PostsStack],
  ['Chat', 'Chat', 'chatbubble', ChatScreen],
  ['About', 'О проекте', 'information-circle', AboutScreen],
] as const;
export type Routes = Record<typeof tabs[number][0], undefined>;
const Tab = createBottomTabNavigator<Routes>();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: '#111', background: '#fff', text: '#111' } };

function Screens() {
  const token = useAuthStore(s => s.token);
  const ready = useAuthStore(s => s.hasHydrated);
  if (!ready) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  if (!token) return <AuthScreen />;
  return (
    <NavigationContainer theme={theme}>
      <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#111', tabBarInactiveTintColor: '#737373',
        tabBarHideOnKeyboard: true, headerTitleAlign: 'center', tabBarLabelStyle: { fontSize: 10 } }}>
        {tabs.map(([name, title, icon, component]) => (
          <Tab.Screen key={name} name={name} component={component} options={{
            title, headerShown: name !== 'Posts',
            tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? icon : `${icon}-outline`} size={22} color={color} />,
          }} />
        ))}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return <SafeAreaProvider><StatusBar style="dark" /><Screens /></SafeAreaProvider>;
}
