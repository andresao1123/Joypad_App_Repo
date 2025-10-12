import useColors from "@/hooks/useColors";
import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

interface ChipProps {
  label: string;
  selected?: boolean;
  onToggle?: () => void;
  style?: ViewStyle;
}

export default function Chip({ label, selected, onToggle, style }: ChipProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onToggle}
      style={({ hovered, pressed }) => [
        styles.base,
        {
          borderColor: selected ? colors.primary : colors.tertiary,
          backgroundColor: selected
            ? colors.primary
            : hovered || pressed
            ? colors.secondary
            : "transparent",
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? colors.secondary : colors.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
});
