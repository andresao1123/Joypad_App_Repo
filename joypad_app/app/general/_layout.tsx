import { Stack } from "expo-router";
import { useContext } from "react";
import { UserContext } from "@/contexts/userContext";

export default function GeneralLayout() {
  const { user, loading } = useContext(UserContext);

  if (loading) return null;

  let initialRoute = "auth";
  if (user && user.verified) initialRoute = "(tabs)";

  console.log("Initial Route:", initialRoute);

  return (
    <Stack initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="auth" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
