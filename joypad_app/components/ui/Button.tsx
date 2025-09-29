import useColors from "@/hooks/useColors";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  size?: ButtonSize;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export default function Button({
  title,
  onPress,
  disabled,
  loading,
  size = "md",
  style,
  accessibilityLabel,
}: ButtonProps) {
  const colors = useColors();

  const sizeStyle = useMemo(() => {
    if (size === "sm") return styles.sizeSm;
    if (size === "lg") return styles.sizeLg;
    return styles.sizeMd;
  }, [size]);

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      style={({ pressed, hovered }) => [
        styles.base,
        sizeStyle,
        {
          backgroundColor: isDisabled
            ? colors.tertiary
            : pressed
            ? colors.secondary
            : colors.primary,
          opacity: hovered ? 0.92 : 1,
          shadowColor: colors.primary,
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: isDisabled ? 0.1 : 0.3,
          shadowRadius: 8,
          elevation: isDisabled ? 2 : 8,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.secondary} />
      ) : (
        <Text style={[styles.title, { color: colors.secondary }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    height: 60,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sizeSm: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sizeMd: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sizeLg: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
});
