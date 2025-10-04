import { useProfile } from "@/hooks/api/useProfile";
import { router } from "expo-router";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function ProfileOverview(){
  const { profile, loading, error, refresh } = useProfile();

  //validate the avatar image
  const profileImgUrl =
    typeof profile?.profile_photo === "string" &&
    profile?.profile_photo.trim() !== "" &&
    profile?.profile_photo !== "null" &&
    profile?.profile_photo !== "undefined"
      ? profile?.profile_photo
      : undefined;

    if(loading){
        return (
            <View style={styles.center}>
                <ActivityIndicator/>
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

    if(!profile){
        return(
            <View style={styles.container}>
                <Text>No profile</Text>
                <Pressable onPress={refresh} style={styles.btnOption}>
                    <Text style={styles.text}>Refresh</Text>
                </Pressable>
            </View>
        );
    }
    
    return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          {profileImgUrl ? (
            <Image source={{ uri: profileImgUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarInitials}>
                {profile.username?.[0]?.toUpperCase() ?? "U"}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{profile.username}</Text>
          <Text style={styles.muted}>{profile.email}</Text>
        </View>
      </View>

      <View style={styles.profileContainer}>
        <Text style={styles.profileText}>User ID: <Text style={styles.bold}>{profile.id}</Text></Text>
        <Text style={styles.profileText}>Sex: <Text style={styles.bold}>{profile.sex ?? "N/A"}</Text></Text>
        <Text style={styles.profileText}>Birthday: <Text style={styles.bold}>{profile.birthday.toISOString() ?? "N/A"}</Text></Text>
      </View>

      <View style={styles.row}>
        <Pressable 
            onPress={() => router.push("/profile/updateProfile")}
            style={styles.btnPrimary}>
            <Text style={styles.btnPrimaryText}>Edit Profile</Text>
        </Pressable>
        <Pressable style={styles.btnOption} onPress={refresh}><Text style={styles.btnText}>Reload</Text></Pressable>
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
});
