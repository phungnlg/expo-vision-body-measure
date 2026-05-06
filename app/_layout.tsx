import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: '#000' }, headerTintColor: '#fff' }}>
        <Stack.Screen name="index" options={{ title: 'Body Measure' }} />
        <Stack.Screen name="capture" options={{ title: 'Capture', presentation: 'fullScreenModal' }} />
      </Stack>
    </>
  );
}
