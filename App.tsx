import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { SettingsProvider, useSettings } from './src/contexts/SettingsContext';
import { CameraScreen } from './src/screens/CameraScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { getSettings } from './src/utils/storage';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { settings, loading } = useSettings();

  if (loading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      <StatusBar style={settings.theme === 'dark' ? 'light' : settings.theme === 'light' ? 'dark' : 'auto'} />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
        initialRouteName="Camera"
      >
        <Stack.Screen name="Camera" component={CameraScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [initialTheme, setInitialTheme] = useState<'system' | 'light' | 'dark'>('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadInitialSettings();
  }, []);

  const loadInitialSettings = async () => {
    try {
      const settings = await getSettings();
      setInitialTheme(settings.theme);
    } catch (error) {
      console.error('Error loading initial settings:', error);
    } finally {
      setReady(true);
    }
  };

  if (!ready) {
    return null; // Or a splash screen
  }

  return (
    <ThemeProvider initialMode={initialTheme}>
      <SettingsProvider>
        <AppNavigator />
      </SettingsProvider>
    </ThemeProvider>
  );
}
