// import UserProfile from "@/components/profile/UserProfile"; // component to get data from API example can be change later
import { UserContext } from "@/contexts/userContext";
import { useProfile } from "@/hooks/api/useProfile";
import useColors from "@/hooks/useColors";
import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useContext } from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function ProfileMenuScreen() {
  const { user, loading, imageUrl } = useProfile();
  const { logOut } = useContext(UserContext);
  const colors = useColors();
  const styles = styleCSS(colors);


  const handleLogoutPress = async () => {
    await logOut();
    router.replace("/auth/login");
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>No user found</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.left}>
        <Pressable onPress={() => router.push("/profile/profileOverview")}>
          <Text style={styles.menuText}>Overview</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            /*  */
          }}
        >
          <Text style={styles.menuText}>My games</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            /*  */
          }}
        >
          <Text style={styles.menuText}>Favorite Games</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            /*  */
          }}
        >
          <Text style={styles.menuText}>Reviews</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            /*  */
          }}
        >
          <Text style={styles.menuText}>Collections</Text>
        </Pressable>
      </View>

      <View style={styles.right}>
        <View style={styles.action}>
          <View style={styles.circle}>
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={{ fontSize: 20, color: "white" }}>
                  {(user?.profile?.username ?? "").trim()?.[0]?.toUpperCase()
                    ?? user?.email?.[0]?.toUpperCase()
                    ?? "U"}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* <View style={styles.action}>
          <View style={styles.circle}>
            <Feather name="plus" size={24} color={colors.tint}/>
          </View>
          <Text style={styles.label}>Add</Text>
        </View> */}

        <Pressable
          style={({ pressed }) => [
            styles.action,
            pressed && styles.btnPressed,
          ]}
          onPress={() => router.push("/profile/notification")}
        >
          <View style={styles.circle}>
            <Ionicons name="notifications-outline" size={24} color={colors.tint} />
          </View>
          <Text style={styles.label}>Notifications</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.action,
            pressed && styles.btnPressed,
          ]}
          onPress={() => router.push("/profile/updateProfile")}
        >
          <View style={styles.circle}>
            <Feather name="edit-3" size={20} color={colors.tint} />
          </View>
          <Text style={styles.label}>Edit Profile</Text>
        </Pressable>

        <View style={styles.action}>
          <View style={styles.circle}>
            <MaterialIcons name="feedback" size={24} color={colors.tint} />
          </View>
          <Text style={styles.label}>Feedback</Text>
        </View>

        <Pressable 
          style={({ pressed }) => [
            styles.action,
            pressed && styles.btnPressed,
          ]}
          onPress={handleLogoutPress}>
          <View style={styles.circle}>
            <Feather name="log-out" size={24} color={colors.error} />
          </View>
          <Text style={styles.label}>Log out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styleCSS = (colors: ReturnType<typeof useColors>) =>  StyleSheet.create({
  screen: { flex: 1, flexDirection: "row", padding: 16 },
  left: {
    flex: 1,
    gap: 10,
  },
  right: { width: 90, alignItems: "center", gap: 18 },

  menuText: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderColor,
    backgroundColor: "white",
  },
  bold: { fontWeight: "700" },

  action: {
    alignItems: "center",
    gap: 4,
  },

  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.avaBorderColor,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  label: { fontSize: 12, color: colors.label },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  avatar: { width: 100, height: 100 },
  avatarPlaceholder: {
    backgroundColor: colors.avaPlaceholder,
    alignItems: "center",
    justifyContent: "center",
  },

  btnPressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  btnDisabled: { opacity: 0.5 },
});
