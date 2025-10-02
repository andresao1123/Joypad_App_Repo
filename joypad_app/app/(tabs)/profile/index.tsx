// import UserProfile from "@/components/profile/UserProfile"; // component to get data from API example can be change later
import { UserContext } from "@/contexts/userContext";
import { User } from "@/models/User";
import { router } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function ProfileMenuScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { logOut } = useContext(UserContext);

  const handleLogoutPress = async () => {
    await logOut();
    router.replace("/auth/login");
  };

  //fetch get from API
  useEffect(() => {
    //mock data for test before API (not have yet)
    setTimeout(() => {
      const mock: User = {
        id: "123",
        username: "haitrieu",
        email: "hai.trieu@example.com",
        avatar:
          "https://scontent.fyyz1-2.fna.fbcdn.net/v/t39.30808-6/504857578_3957244754605800_7288382967464746848_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=iUavsAEBCcsQ7kNvwGlMBwp&_nc_oc=AdnRRjb_hC3e55I6x7vP45ouh_Kiq_i88QGkKqY2NCjyjx84zikTOZTNrBgO7XQxaCSNpQ7HrpyRniFmJGt_vfys&_nc_zt=23&_nc_ht=scontent.fyyz1-2.fna&_nc_gid=McO8nUcBzxXr-41q94swfA&oh=00_Afa3h3UNtXk2pdPCEuLtDfSO5dX9_FQNlBNaB4WFQCjQLQ&oe=68D50159",
        created_at: new Date("2025-01-01T10:00:00"),
        updated_at: new Date("2025-02-01T10:00:00"),
      };
      setUser(mock);
      setLoading(false);
    }, 500);
  }, []);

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
        <Pressable
          onPress={() => {
            /*  */
          }}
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
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={{ fontSize: 20, color: "white" }}>
                  {user.username[0].toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.label}>{user.username}</Text>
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
