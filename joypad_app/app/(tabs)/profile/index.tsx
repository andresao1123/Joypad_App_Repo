// import UserProfile from "@/components/profile/UserProfile"; // component to get data from API example can be change later
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ProfileMenuScreen() {
  return (
    <View style={styles.container}>
      <Pressable style={styles.item} onPress={() => router.push("/(tabs)/profile/notification")}>
        <Text style={styles.itemText}>Notifications</Text>
      </Pressable>

      <Pressable style={styles.item} onPress={() => {/* router.push(...) các màn khác */}}>
        <Text style={styles.itemText}>Update profile</Text>
      </Pressable>

      <Pressable style={styles.item} onPress={() => {/* router.push(...) */}}>
        <Text style={styles.itemText}>Saved items</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  item: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "white",
  },
  itemText: { fontSize: 16, fontWeight: "600" },
});
