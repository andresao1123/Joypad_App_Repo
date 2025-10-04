import { formatBirthday } from "@/helpers/format";
import { useProfile } from "@/hooks/api/useProfile";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function ProfileOverview(){
    const { loading, error, imageUrl, user, refresh, save, } = useProfile();

    if(loading){
        return (
            <View style={styles.center}>
                <ActivityIndicator/>
                <Text style={{ color: "#fff", marginTop: 8 }}>Loading…</Text>
            </View>
        );
    }

    else if(error){
        return(
            <View style={styles.container}>
                <Text style={styles.error}>{error}</Text>
                <Pressable 
                    onPress={refresh}
                    style={styles.btnOption}
                    >
                    <Text style={styles.text}>Refresh</Text>
                </Pressable>
            </View>
        );
    }

    if(!user){
        return(
            <View style={styles.container}>
                <Text>No profile</Text>
                <Pressable style={styles.btnOption}
                           onPress={refresh}>
                    <Text style={styles.text}>Refresh</Text>
                </Pressable>
            </View>
        );
    }
    
    return (
    <ScrollView 
      style={{ flex: 1, backgroundColor: "#000" }}
      contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarInitials}>
                {user.profile?.username?.[0]?.toUpperCase() ?? "U"}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{user.profile?.username}</Text>
          <Text style={styles.muted}>{user.email}</Text>
        </View>
      </View>

      <View style={styles.profileContainer}>
        <Text style={styles.profileText}>Phone Number: <Text style={styles.bold}>{user?.profile?.phone}</Text></Text>
        <Text style={styles.profileText}>Birthday: <Text style={styles.bold}>{formatBirthday(user?.profile?.birthday)}</Text></Text>
        <View style={styles.statusRow}>
          <Text style={styles.profileText}>Profile status:</Text>
          {user?.profile_completed ? (
            <Feather name="check-circle" size={20} color="#10B981" />
          ) : (
            <Feather name="x-circle" size={20} color="#EF4444" />
          )}
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.profileText}>Verify Status:</Text>
          {user?.verified ? (
            <Feather name="check-circle" size={20} color="#10B981" />
          ) : (
            <Feather name="x-circle" size={20} color="#EF4444" />
          )}
        </View>

      </View>

      <View style={styles.row}>
        <Pressable 
            onPress={() => router.push("/profile/updateProfile")}
            style={styles.btnPrimary}>
            <Text style={styles.btnPrimaryText}>Edit Profile</Text>
        </Pressable>
        <Pressable style={styles.btnOption} onPress={refresh} ><Feather name="refresh-cw" size={18} color="#E5E7EB" /></Pressable>
      </View>

      {/* The recommend game, and more information */}
    </ScrollView>
  );
}

const AVATAR_SIZE = 96;


const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    gap: 16,
    backgroundColor: "#000",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#fff",
  },
  text: {
    color: "#fff",
  },
  muted: {
    color: "#9CA3AF",
  },
  error: {
    color: "#EF4444",
  },

  avatarCircle: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    overflow: "hidden",
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  avatarPlaceholder: {
    backgroundColor: "#374151",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
  },

  profileContainer: {
    backgroundColor: "#0B0B0B",
    borderRadius: 12,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  profileText: {
    color: "#E5E7EB",
  },
  bold: {
    fontWeight: "600",
    color: "#fff",
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  btnPrimary: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#FACC15",
    alignItems: "center",
  },
  btnPrimaryText: {
    color: "#111827",
    fontWeight: "700",
  },

  btnOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  btnText: {
    color: "#E5E7EB",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

});
