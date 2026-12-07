import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Твои существующие экраны
import WelcomeScreen from './src/screens/WelcomeScreen';
import CounterScreen from './src/screens/CounterScreen';
import AboutScreen from './src/screens/AboutScreen';
import NameScreen from './src/screens/NameScreen';
import TimerScreen from './src/screens/TimerScreen';
import PostsScreen from './src/screens/PostsScreen';
import PostViewScreen from './src/screens/PostViewScreen';

// Новые экраны (их нужно будет создать в папке src/screens)
import LoginScreen from './src/screens/LoginScreen';
import RegistrationScreen from './src/screens/RegistrationScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Стек для постов (оставляем как было)
function PostsStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen name="PostsList" component={PostsScreen} options={{ title: 'Posts' }} />
            <Stack.Screen name="PostView" component={PostViewScreen} options={{ title: 'Post' }} />
        </Stack.Navigator>
    );
}

// Выносим Табы в отдельную функцию, чтобы использовать их как один из экранов главного Стека
function MainTabs() {
    return (
        <Tab.Navigator>
            <Tab.Screen name="Welcome" component={WelcomeScreen} />
            <Tab.Screen name="Counter" component={CounterScreen} />
            <Tab.Screen name="About" component={AboutScreen} />
            <Tab.Screen name="Name" component={NameScreen} />
            <Tab.Screen name="Timer" component={TimerScreen} />
            <Tab.Screen name="Posts" component={PostsStack} options={{ headerShown: false }} />
        </Tab.Navigator>
    );
}

// Главный компонент приложения
export default function App() {
    return (
        <NavigationContainer>
            {/* Главный стек навигации */}
            <Stack.Navigator initialRouteName="Login">
                {/* Экран Логина */}
                <Stack.Screen 
                    name="Login" 
                    component={LoginScreen} 
                    options={{ headerShown: false }} // Скрываем верхнюю шапку для красоты
                />
                {/* Экран Регистрации */}
                <Stack.Screen 
                    name="Registration" 
                    component={RegistrationScreen} 
                    options={{ headerShown: false }} 
                />
                {/* Основное приложение (Табы) */}
                <Stack.Screen 
                    name="MainApp" 
                    component={MainTabs} 
                    options={{ headerShown: false }} 
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}