import { Stack } from "expo-router";
import React from "react";

export default function ProfileStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: "Profile" }} />
      <Stack.Screen name="notification" options={{ title: "Notifications" }} />
      <Stack.Screen name="updateProfile" options={{ title: "Update Your Profile" }} />
      <Stack.Screen name="profileOverview" options={{ title: "Profile Overview" }} />
    </Stack>
  );
}
