import { Profile } from "@/types/api/Profile";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function ProfileOverview(){
    //const { profile, loading, error, refresh } = useProfile();
    
    const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mockFetch = useCallback(() => {
        setLoading(true);
    setError(null);
    // fake API call
    setTimeout(() => {
      // mock data
      const mockProfile: Profile = {
          id: 12345,
          email: "mockuser@example.com",
          username: "Mock User",
          profile_photo: "https://scontent.fyyz1-2.fna.fbcdn.net/v/t39.30808-6/555569898_4068012196862388_5553212676136758711_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=I34TOfTSvLIQ7kNvwEl71ZV&_nc_oc=AdkdkGG9I5fBzjIXXm1VvkxmSUN50nZbmiUQiBqiOhuD9VkSWvLYhiNaQVp4fu58zs9ADdb_uZp1p2X3sAyS18it&_nc_zt=23&_nc_ht=scontent.fyyz1-2.fna&_nc_gid=YTsV_Bm5LGQG9SnsUz4IxQ&oh=00_AfcF31BcyqSGguVfWhKwOZEPP2ye9GFDIYuan9hvP1_X0w&oe=68E50F4A",
          sex: "Male",
          birthday: new Date(),
          user_id: "1123"
      };
      setProfile(mockProfile);
      setLoading(false);
    }, 1200); // giả lập 1.2s delay
  }, []);

  useEffect(() => {
    mockFetch();
    console.log("calling mockFetch success");
  }, [mockFetch]);


    if(loading){
        return (
            <View style={styles.center}>
                <ActivityIndicator/>
            </View>
        );
    }

    // else if(error){
    //     return(
    //         <View style={styles.container}>
    //             <Text style={styles.error}>{error}</Text>
    //             <Pressable 
    //                 onPress={refresh}
    //                 style={styles.btnOption}
    //                 >
    //                 <Text>Retry</Text>
    //             </Pressable>
    //         </View>
    //     );
    // }

    if(!profile){
        return(
            <View style={styles.container}>
                <Text>No profile</Text>
                <Pressable onPress={mockFetch} style={styles.btnOption}>
                    <Text>Refresh</Text>
                </Pressable>
            </View>
        );
    }

    return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          {profile.profile_photo ? (
            <Image source={{ uri: profile.profile_photo }} style={styles.avatar} />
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
        <Text style={styles.profileText}>Sex: <Text style={styles.bold}>{profile.sex ?? "N/A"}</Text></Text>
        <Text style={styles.profileText}>Birthday: <Text style={styles.bold}>{profile.birthday.toISOString()}</Text></Text>
        <Text style={styles.profileText}>User ID: <Text style={styles.bold}>{profile.user_id}</Text></Text>
      </View>

      <View style={styles.row}>
        <Pressable 
            onPress={() => router.push("/profile/updateProfile")}
            style={styles.btnPrimary}>
            <Text style={styles.btnPrimaryText}>Edit Profile</Text>
        </Pressable>
        <Pressable style={styles.btnOption} onPress={mockFetch}><Text style={styles.btnText}>Reload</Text></Pressable>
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
