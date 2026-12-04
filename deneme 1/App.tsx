import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GlassBackground } from './src/components/GlassBackground';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppTabs } from './src/navigation/AppTabs';
import { AuthScreen } from './src/screens/AuthScreen';
import { glassTheme } from './src/theme/glass';

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: glassTheme.colors.backgroundGradient[0],
    card: 'transparent',
    text: glassTheme.colors.textPrimary,
    border: glassTheme.colors.glassBorder,
    primary: glassTheme.colors.accent,
  },
};

function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <GlassBackground>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={glassTheme.colors.accent} />
        </View>
      </GlassBackground>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <AppTabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
