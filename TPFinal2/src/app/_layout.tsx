import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#18574B" },
        headerTintColor: "#FAF9F4",
      }}
    >
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="explore"
        options={{ title: "Explorer L’Assomption" }}
      />
    </Stack>
  );
}