import { useProfile } from "@/hooks/api/useProfile";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Stack } from "expo-router";
import React from "react";
import FlashMessage from "react-native-flash-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileStackLayout() {

  //set the safe area for the toast
  const insets = useSafeAreaInsets();
  const tabH = useBottomTabBarHeight();

  const { user } = useProfile();
  const backTitle = "Profile";
  return (
    <>
      <Stack screenOptions={{ headerShown: true }}>
        <Stack.Screen name="index" options={{ title: user?.profile?.username }} />
        <Stack.Screen 
          name="notification" 
          options={{ 
            title: "Notifications", 
            headerBackTitle: backTitle,
            
            }} />
        <Stack.Screen 
          name="updateProfile"
          options={{ 
            title: "Profile Overview", 
            headerBackTitle: backTitle,
            }}/>
        <Stack.Screen 
          name="profileOverview" 
          options={{ 
            title: "Profile Overview", 
            headerBackTitle: backTitle,
            }} />
        <Stack.Screen 
          name="favorites" 
          options={{ 
            title: "Favorite Game", 
            headerBackTitle: backTitle 
            }} />
      </Stack>
      <FlashMessage
        position="bottom"
        floating
        style={{
          marginBottom: tabH + insets.bottom + 2, // move toast up 12 from the nav bottom. 
          zIndex: 9999,
          elevation: 9999,
        }}
      />
          {/* make sure this notification always flow on top layer */}
      </>
  );
}
