import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from './screens/WelcomeScreen';
import CounterScreen from './screens/CounterScreen';
import NameScreen from './screens/NameScreen';
import TimerScreen from './screens/TimerScreen';
import PostsScreen from './screens/PostsScreen';
import PostViewScreen from './screens/PostViewScreen';
import EditPostScreen from './screens/EditPostScreen';
import CreatePostScreen from './screens/CreatePostScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PostsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Posts' }} />
      <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Пост' }} />
      <Stack.Screen name="EditPost" component={EditPostScreen} options={{ title: 'Редактировать' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Home" component={WelcomeScreen} />
        <Tab.Screen name="Labs" component={CounterScreen} />
        <Tab.Screen name="Name" component={NameScreen} />
        <Tab.Screen name="Timer" component={TimerScreen} />
        <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
        <Tab.Screen name="Create" component={CreatePostScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}