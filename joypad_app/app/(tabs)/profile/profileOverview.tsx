import { formatBirthday } from "@/helpers/format";
import { useProfile } from "@/hooks/api/useProfile";
import useColors from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef } from "react";
import { ActivityIndicator, Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function ProfileOverview(){
    const { loading, error, imageUrl, user, refresh, save, } = useProfile();
    const colors = useColors();
    const styles = styleCSS(colors);

    //effect spin for refresh 
      const reloadSpin = useRef(new Animated.Value(0)).current;
      const spinReloadOnce = () => {
      reloadSpin.setValue(0);
      Animated.timing(reloadSpin, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    };

    const spin = reloadSpin.interpolate({
      inputRange: [0, 1],
      outputRange: ["0deg", "360deg"],
    });

    if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.mutedSpacing}>Loading…</Text>
      </View>
    );
  }

  else if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <Pressable onPress={refresh} style={styles.btnOption}>
          <Text style={styles.text}>Refresh</Text>
        </Pressable>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No profile</Text>
        <Pressable style={styles.btnOption} onPress={refresh}>
          <Text style={styles.text}>Refresh</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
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
        <Text style={styles.profileText}>
          Phone Number: <Text style={styles.bold}>{user?.profile?.phone}</Text>
        </Text>
        <Text style={styles.profileText}>
          Birthday: <Text style={styles.bold}>{formatBirthday(user?.profile?.birthday)}</Text>
        </Text>

        <View style={styles.statusRow}>
          <Text style={styles.profileText}>Profile status:</Text>
          {user?.profile_completed ? (
            <Feather name="check-circle" size={20} color={colors.success} />
          ) : (
            <Feather name="x-circle" size={20} color={colors.error} />
          )}
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.profileText}>Verify Status:</Text>
          {user?.verified ? (
            <Feather name="check-circle" size={20} color={colors.success} />
          ) : (
            <Feather name="x-circle" size={20} color={colors.error} />
          )}
        </View>
      </View>

      <View style={styles.row}>
        <Pressable
          onPress={() => router.push("/profile/updateProfile")}
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.btnPrimaryText}>Edit Profile</Text>
        </Pressable>
        <Pressable 
          style={({ pressed }) => [
            styles.btnOption,
            pressed && styles.btnPressed,
          ]}
          onPress={() => {
            spinReloadOnce();
            refresh();
          }}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <Feather name="refresh-cw" size={18} color={colors.iconSubtle} />
          </Animated.View>         
        </Pressable>

        
      </View>

      {/* The recommend game, and more information */}
    </ScrollView>
  );
}

const AVATAR_SIZE = 96;


const styleCSS = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flexGrow: 1,
      padding: 16,
      gap: 16,
      backgroundColor: colors.background,
    },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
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
      color: colors.text,
    },
    text: {
      color: colors.text,
    },
    mutedSpacing: {
      color: colors.text,
      marginTop: 8,
    },
    muted: {
      color: colors.textMuted,
    },
    error: {
      color: colors.error,
    },

    avatarCircle: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.avaBorderColor,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    avatar: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
    },
    avatarPlaceholder: {
      backgroundColor: colors.avaPlaceholder,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarInitials: {
      color: colors.text,
      fontSize: 28,
      fontWeight: "700",
    },

    profileContainer: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },
    profileText: {
      color: colors.textSecondary,
    },
    bold: {
      fontWeight: "600",
      color: colors.text,
    },

    row: {
      flexDirection: "row",
      gap: 12,
    },

    btnPrimary: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: "center",
    },
    btnPrimaryText: {
      color: colors.onPrimary,
      fontWeight: "700",
    },

    btnOption: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
      alignItems: "center",
      justifyContent: "center",
    },

    statusRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    //effect
    btnPressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
    btnDisabled: { opacity: 0.5 },
  });
