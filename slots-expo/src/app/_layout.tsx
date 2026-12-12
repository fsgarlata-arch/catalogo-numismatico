import { useEffect } from 'react'
import { Platform } from 'react-native'
import { Stack } from 'expo-router'
import * as ScreenOrientation from 'expo-screen-orientation'
import { StatusBar } from 'expo-status-bar'
import { CalendarioProvider } from '../dati/calendario'
import { OrariProvider } from '../dati/orari'
import { C } from '../lib/colori'

export default function Layout() {
  // Sull'iPhone l'app sta in verticale (StandBy a parte); sull'iPad si gira liberamente.
  useEffect(() => {
    if (Platform.OS === 'ios' && Platform.isPad) ScreenOrientation.unlockAsync().catch(() => {})
  }, [])

  return (
    <OrariProvider>
      <CalendarioProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.sfondo }, animation: 'none' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="settimana" />
          <Stack.Screen name="riunione/[id]" options={{ animation: 'default' }} />
          <Stack.Screen name="orari" options={{ presentation: 'modal', animation: 'default' }} />
          <Stack.Screen name="standby" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        </Stack>
      </CalendarioProvider>
    </OrariProvider>
  )
}
