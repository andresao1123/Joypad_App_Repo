// import UserProfile from "@/components/profile/UserProfile"; // component to get data from API example can be change later
import { UserContext } from "@/contexts/userContext";
import { useProfile } from "@/hooks/api/useProfile";
import { router } from "expo-router";
import React, { useContext } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";

export default function ProfileMenuScreen() {
  const { profile, loading, error, refresh } = useProfile();
  const { logOut } = useContext(UserContext);

  const profileImgUrl =
    typeof profile?.profile_photo === "string" &&
    profile?.profile_photo.trim() !== "" &&
    profile?.profile_photo !== "null" &&
    profile?.profile_photo !== "undefined"
      ? profile?.profile_photo
      : undefined;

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

  // else if(error){
  //   return(
  //       <View style={styles.container}>
  //           <Text style={styles.error}>{error}</Text>
  //           <Pressable 
  //               onPress={refresh}
  //               style={styles.btnOption}
  //               >
  //               <Text style={styles.text}>Refresh</Text>
  //           </Pressable>
  //       </View>
  //   );
  // }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Text>No user found</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.left}>
        <Pressable
          onPress={() => router.push("/profile/profileOverview")}
        >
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
          <Text style={styles.menuText}>Wishlist</Text>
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
            {(
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={{ fontSize: 20, color: "white" }}>
                  {profile.username[0].toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.label}>{profile.username}</Text>
        </View>

        <View style={styles.action}>
          <View style={styles.circle}>
            <Text style={styles.icon}>＋</Text>
          </View>
          <Text style={styles.label}>Add</Text>
        </View>

        <Pressable
          style={styles.action}
          onPress={() => router.push("/profile/notification")}
        >
          <View style={styles.circle}>
            <Text style={styles.icon}>🔔</Text>
          </View>
          <Text style={styles.label}>Notifications</Text>
        </Pressable>

        <Pressable
          style={styles.action}
          onPress={() => router.push("/profile/updateProfile")}
        >
          <View style={styles.circle}>
            <Text style={styles.icon}>⚙️</Text>
          </View>
          <Text style={styles.label}>Setting</Text>
        </Pressable>

        <View style={styles.action}>
          <View style={styles.circle}>
            <Text style={styles.icon}>💬</Text>
          </View>
          <Text style={styles.label}>Feedback</Text>
        </View>

        <Pressable style={styles.action} onPress={handleLogoutPress}>
          <View style={styles.circle}>
            <Text style={styles.icon}>⎋</Text>
          </View>
          <Text style={styles.label}>Log out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    borderColor: "#e5e7eb",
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
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  icon: { color: "white", fontSize: 20, fontWeight: "700" },
  label: { fontSize: 12, color: "#777" },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  avatar: { width: 100, height: 100 },
  avatarPlaceholder: {
    backgroundColor: "#6B7280",
    alignItems: "center",
    justifyContent: "center",
  },
});
