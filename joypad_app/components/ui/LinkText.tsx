import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import useColors from "@/hooks/useColors";

interface LinkTextProps {
  children: string;
  onPress: () => void;
}

export default function LinkText({ children, onPress }: LinkTextProps) {
  const colors = useColors();

  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ hovered }) => [styles.base, hovered && styles.hovered] }>
      {({ hovered }) => (
        <Text
          style={[
            styles.text,
            { color: colors.text, textDecorationLine: hovered ? "underline" : "none" },
          ]}
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 4,
  },
  hovered: {},
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
});


