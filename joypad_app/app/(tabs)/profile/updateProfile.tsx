import useColors from "@/hooks/useColors";
import { User } from "@/models/User";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { ScrollView } from "react-native-reanimated/lib/typescript/Animated";

export default function NotificationsScreen() {
  const colors = useColors();

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [username, setUsername] = useState("");

    useEffect(() => {
        
        //mock data for test before API (not have yet)
        setTimeout(() => {
          const mock: User = {
            id: "123",
            username: "haitrieu",
            email: "hai.trieu@example.com",
            avatar: "https://scontent.fyyz1-2.fna.fbcdn.net/v/t39.30808-6/504857578_3957244754605800_7288382967464746848_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=iUavsAEBCcsQ7kNvwGlMBwp&_nc_oc=AdnRRjb_hC3e55I6x7vP45ouh_Kiq_i88QGkKqY2NCjyjx84zikTOZTNrBgO7XQxaCSNpQ7HrpyRniFmJGt_vfys&_nc_zt=23&_nc_ht=scontent.fyyz1-2.fna&_nc_gid=McO8nUcBzxXr-41q94swfA&oh=00_Afa3h3UNtXk2pdPCEuLtDfSO5dX9_FQNlBNaB4WFQCjQLQ&oe=68D50159",
            created_at: new Date("2025-01-01T10:00:00"),
            updated_at: new Date("2025-02-01T10:00:00"),
          };
          setUser(mock);
          setUsername(mock.username);
          setLoading(false);
        }, 500);
      }, []);
    
      if(loading){
        return (
           <View style={styles.center}>
            <ActivityIndicator />
          </View>
        );
      }
    
      if(!user){
        return (
          <View style={styles.center}>
            <Text>No user found</Text>
          </View>
        );
      }
  
  return (
    <ScrollView
        contentContainerStyle={[
        styles.scroll,
        { backgroundColor: colors.background },
            ]}
            keyboardShouldPersistTaps="handled"
    >

    </ScrollView>
  );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    scroll: { paddingHorizontal: 16, paddingVertical: 12 },

  
});

