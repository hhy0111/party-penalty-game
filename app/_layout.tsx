import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initializeMobileAds } from '@/services/adMob';
import { GameProvider } from '@/store/gameStore';

export default function RootLayout() {
  useEffect(() => {
    initializeMobileAds();
  }, []);

  return (
    <GameProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </GameProvider>
  );
}
