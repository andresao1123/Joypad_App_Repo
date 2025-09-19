import useColors from "@/hooks/useColors";
import React from "react";
import { ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SafeScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ("top" | "bottom" | "left" | "right")[];
  backgroundColor?: string;
}

export default function SafeScreen({
  children,
  style,
  edges,
  backgroundColor,
}: SafeScreenProps) {
  const colors = useColors();

  return (
    <SafeAreaView
      style={[
        {
          flex: 1,
          backgroundColor: backgroundColor || colors.secondary,
        },
        style,
      ]}
      edges={edges}
    >
      {children}
    </SafeAreaView>
  );
}
