import { StyleSheet, Text, View } from "react-native";

import SafeScreen from "@/components/SafeScreen";

export default function TabTwoScreen() {
  return (
    <SafeScreen>
      <View>
        <Text>Explore</Text>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: "#808080",
    bottom: -90,
    left: -35,
    position: "absolute",
  },
  titleContainer: {
    flexDirection: "row",
    gap: 8,
  },
});
