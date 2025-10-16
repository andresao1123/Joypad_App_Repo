import { Stack } from "expo-router";
import React from "react";
import FlashMessage from "react-native-flash-message";

export default function ProfileStackLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: true }}>
        <Stack.Screen name="index" options={{ title: "Profile" }} />
        <Stack.Screen name="notification" options={{ title: "Notifications" }} />
        <Stack.Screen name="updateProfile" options={{ title: "Update Your Profile" }} />
        <Stack.Screen name="profileOverview" options={{ title: "Profile Overview" }} />
      </Stack>
      <FlashMessage 
          position="center" 
          floating 
          style={{zIndex: 9999, elevation: 9999}}/> 
          {/* make sure this notification always flow on top layer */}
    </>
  );
}
