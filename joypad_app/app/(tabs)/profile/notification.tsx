import useColors from "@/hooks/useColors";
import React from "react";
import { Text, View } from "react-native";

export default function NotificationsScreen() {
  const colors = useColors();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.background,
      }}
    >
      <Text style={{ color: colors.text }}>Notification screen</Text>
    </View>
  );
}
