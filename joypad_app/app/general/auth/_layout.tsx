import { Stack } from "expo-router";
import { useContext } from "react";
import { UserContext } from "@/contexts/userContext";

export default function AuthLayout() {
  const { user, loading } = useContext(UserContext);

  if (loading) return null;

  let initialRoute = "login";
  if (user && !user.verified) initialRoute = "check-email";

  return (
    <Stack initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="check-email" />
    </Stack>
  );
}
