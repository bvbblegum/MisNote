import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="problem/[id]"
        options={{
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
