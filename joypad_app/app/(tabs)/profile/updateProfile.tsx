import useColors from "@/hooks/useColors";
import { User } from "@/models/user";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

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
            created_at: new Date("2025-01-01T10:00:00"),
            updated_at: new Date("2025-02-01T10:00:00"),
            verified: true,
            profile_completed:true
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

