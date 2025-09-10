// This is a shim for web and Android where the tab bar is generally opaque.
import useColors from "@/hooks/useColors";
import { View } from "react-native";

export default function TabBarBackground() {
  const colors = useColors();

  return (
    <View
      style={{
        backgroundColor: colors.background,
        flex: 1,
      }}
    />
  );
}

export function useBottomTabOverflow() {
  return 0;
}
