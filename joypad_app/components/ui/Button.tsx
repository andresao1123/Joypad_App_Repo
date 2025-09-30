import useColors from "@/hooks/useColors";
import { ButtonProps } from "@/types/ui/Button";
import React, { useMemo } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

export default function Button({
  title,
  onPress,
  disabled,
  loading,
  size = "md",
  variant = "solid",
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
  const isOutlined = variant === "outlined";
  const contentColor = isOutlined ? colors.primary : colors.secondary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      style={({ pressed, hovered }) => [
        styles.base,
        sizeStyle,
        isOutlined
          ? {
              backgroundColor: pressed ? colors.tertiary : colors.background,
              borderColor: isDisabled ? colors.tertiary : colors.primary,
              opacity: hovered ? 0.92 : 1,
              elevation: 0,
              shadowOpacity: 0,
            }
          : {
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
              borderColor: colors.primary,
            },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <Text style={[styles.title, { color: contentColor }]}>{title}</Text>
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
