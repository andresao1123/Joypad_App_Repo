import { RegistrationProvider } from "@/hooks/useRegistration";
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <RegistrationProvider>
      <Stack initialRouteName="login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="register" />
        <Stack.Screen name="personal-info" />
      </Stack>
    </RegistrationProvider>
  );
}
