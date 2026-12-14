import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Celebrations } from '../components/jeu';
import { Chargement } from '../components/ui';
import { C } from '../components/theme';
import { StoreProvider, useStore } from '../store/store';

function Navigation() {
  const { pret } = useStore();
  if (!pret) return <Chargement />;
  return (
    <>
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: C.fond },
        headerTintColor: C.nuit,
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        headerBackTitle: 'Retour',
        contentStyle: { backgroundColor: C.fond },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="bienvenue" options={{ presentation: 'modal', title: 'Bienvenue', gestureEnabled: false }} />
      <Stack.Screen name="concours/direct" options={{ title: 'Concours', gestureEnabled: false }} />
      <Stack.Screen name="pratique/session" options={{ title: 'Pratique' }} />
      <Stack.Screen name="dictee/seance" options={{ title: 'Dictée', gestureEnabled: false }} />
    </Stack>
    <Celebrations />
    </>
  );
}

export default function Racine() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Navigation />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
