import { UserContext } from "@/contexts/userContext";
import { Stack } from "expo-router";
import { useContext } from "react";

export default function AuthLayout() {
  const { user, loading } = useContext(UserContext);

  let initialRoute = "login";
  if (user && !user.verified) initialRoute = "check-email";

  return (
    <Stack
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="register" />
      <Stack.Screen name="personal-info" />
      <Stack.Screen name="check-email" />
    </Stack>
  );
}
