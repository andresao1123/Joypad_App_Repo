import { UserContext } from "@/contexts/userContext";
import { RegistrationProvider } from "@/hooks/useRegistration";
import { Stack } from "expo-router";
import { useContext } from "react";

export default function AuthLayout() {
  const { user } = useContext(UserContext);

  const initialRoute = user && !user.verified ? "check-email" : "login";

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
