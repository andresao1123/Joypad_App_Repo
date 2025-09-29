import useColors from "@/hooks/useColors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

interface DividerProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconSize?: number;
  style?: ViewStyle;
}

const Divider: React.FC<DividerProps> = ({
  icon = "person",
  iconSize = 16,
  style,
}) => {
  const colors = useColors();

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.line, { backgroundColor: colors.tertiary }]} />
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name={icon} size={iconSize} color={colors.tertiary} />
      </View>
      <View style={[styles.line, { backgroundColor: colors.tertiary }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    opacity: 0.3,
  },
  center: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
  },
});

export default Divider;
