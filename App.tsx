import 'react-native-get-random-values';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import React, { useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { SessionsProvider } from './src/store/SessionsContext';
import { setupAndroidChannel } from './src/utils/notifications';
import { HomeScreen } from './src/screens/HomeScreen';
import { CreateSessionScreen } from './src/screens/CreateSessionScreen';
import { BlockingScreen } from './src/screens/BlockingScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { MainTabParamList, RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#0F0F1A', borderTopColor: '#1E1E2E' },
        tabBarActiveTintColor: '#7C6FFF',
        tabBarInactiveTintColor: '#555',
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Sessões', tabBarIcon: ({ color }) => null }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ tabBarLabel: 'Histórico', tabBarIcon: ({ color }) => null }}
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const navigationRef = useRef<any>(null);

  useEffect(() => {
    setupAndroidChannel();
  }, []);

  // Handle notification tap → open blocking screen
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      if (data?.type === 'blocking_trigger' && data?.sessionId) {
        navigationRef.current?.navigate('BlockingScreen', { sessionId: data.sessionId });
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0F0F1A' },
          headerTintColor: '#FFF',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#0F0F1A' },
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="CreateSession"
          component={CreateSessionScreen}
          options={{ title: 'Nova Sessão' }}
        />
        <Stack.Screen
          name="BlockingScreen"
          component={BlockingScreen}
          options={{
            title: '',
            headerShown: false,
            gestureEnabled: false, // prevent swipe-back on iOS
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SessionsProvider>
      <RootNavigator />
    </SessionsProvider>
  );
}
