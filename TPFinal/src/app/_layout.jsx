import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerTintColor: 'white' }}>
      <Stack.Screen name="index" options={{
        title: 'L’Assomption',
        headerStyle: { backgroundColor: '#183F38' }
      }} />
      <Stack.Screen name="liste" options={{
        title: 'Attraits à proximité',
        headerStyle: { backgroundColor: '#854129' }
      }} />
    </Stack>
  );
}
