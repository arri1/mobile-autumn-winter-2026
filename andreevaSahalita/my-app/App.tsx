import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from './src/screens/WelcomeScreen';
import CounterScreen from './src/screens/CounterScreen';
import AboutScreen from './src/screens/AboutScreen';
import NameScreen from './src/screens/NameScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import EditPostScreen from './src/screens/EditPostScreen';
import ChatScreen from './src/screens/ChatScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegistrationScreen from './src/screens/RegistrationScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function PostsStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Posts' }} />
            <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Post' }} />
            <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ title: 'Новый пост' }} />
            <Stack.Screen name="EditPost" component={EditPostScreen} options={{ title: 'Редактировать' }} />
        </Stack.Navigator>
    );
}

function MainTabs() {
    return (
        <Tab.Navigator>
            <Tab.Screen name="Welcome" component={WelcomeScreen} />
            <Tab.Screen name="Counter" component={CounterScreen} />
            <Tab.Screen name="About" component={AboutScreen} />
            <Tab.Screen name="Name" component={NameScreen} />
            <Tab.Screen name="Timer" component={TimerScreen} />
            <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
            <Tab.Screen name="Chat" component={ChatScreen} />
        </Tab.Navigator>
    );
}

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Login">
                <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Registration" component={RegistrationScreen} options={{ headerShown: false }} />
                <Stack.Screen name="MainApp" component={MainTabs} options={{ headerShown: false }} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}