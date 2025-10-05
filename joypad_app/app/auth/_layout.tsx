import { UserContext } from "@/contexts/userContext";
import { RegistrationProvider } from "@/hooks/useRegistration";
import { Stack } from "expo-router";
import { useContext } from "react";

export default function AuthLayout() {
  const { user, loading } = useContext(UserContext);

  if (loading) {
    return null;
  }

  let initialRoute = "login";

  if (user && !user.verified) {
    initialRoute = "check-email";
  }

  if (user && !user.profile_completed) {
    initialRoute = "personal-info";
  }

  console.log("Initial route in AuthLayout:", initialRoute);

  return (
    <RegistrationProvider>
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
    </RegistrationProvider>
  );
}
