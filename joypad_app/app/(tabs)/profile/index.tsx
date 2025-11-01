// import UserProfile from "@/components/profile/UserProfile"; // component to get data from API example can be change later
import TwoFaCodeSheet from "@/components/profile/TwoFaCodeSheet";
import TwoFaInfoSheet, {
  TwoFaOtpCreationResult,
} from "@/components/profile/TwoFaInfoSheet";
import { UserContext } from "@/contexts/userContext";
import { useProfile } from "@/hooks/api/useProfile";
import useColors from "@/hooks/useColors";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useContext, useState } from "react";

import { User } from "@/models/user";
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
  const { logOut, setUser } = useContext(UserContext);
  const colors = useColors();
  const styles = styleCSS(colors);
  const [isTwoFaInfoVisible, setIsTwoFaInfoVisible] = useState(false);
  const [isTwoFaCodeVisible, setIsTwoFaCodeVisible] = useState(false);
  const [twoFaFactorSid, setTwoFaFactorSid] = useState<string | null>(null);
  const [twoFaBindingUri, setTwoFaBindingUri] = useState<string | null>(null);
  const [twoFaBindingSecret, setTwoFaBindingSecret] = useState<string | null>(
    null
  );

  const handleLogoutPress = async () => {
    await logOut();
    router.replace("/auth/login");
  };

  const openTwoFaInfoSheet = () => {
    setIsTwoFaInfoVisible(true);
  };

  const closeTwoFaInfoSheet = () => {
    setIsTwoFaInfoVisible(false);
  };

  const closeTwoFaCodeSheet = () => {
    setIsTwoFaCodeVisible(false);
    setTwoFaFactorSid(null);
    setTwoFaBindingUri(null);
    setTwoFaBindingSecret(null);
  };

  const handleTwoFaOtpCreated = (result: TwoFaOtpCreationResult) => {
    if (result.user) {
      setUser(result.user);
    }

    setTwoFaFactorSid(result.factorSid);
    setTwoFaBindingUri(result.bindingUri);
    setTwoFaBindingSecret(result.bindingSecret);
    setIsTwoFaCodeVisible(true);
  };

  const handleTwoFaEnabled = (enabledUser: User) => {
    setUser(enabledUser);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.tint} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyStateText}>No user found</Text>
      </View>
    );
  }

  return (
    <>
      <View style={styles.screen}>
        <View style={styles.left}>
          <Pressable
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.btnPressed,
            ]}
            onPress={() => router.push("/profile/profileOverview")}
          >
            <Text style={styles.menuButtonLabel}>Overview</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.btnPressed,
            ]}
            onPress={() => {
              /*  */
            }}
          >
            <Text style={styles.menuButtonLabel}>My games</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.btnPressed,
            ]}
            onPress={() => {
              /*  */
            }}
          >
            <Text style={styles.menuButtonLabel}>Favorite Games</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.btnPressed,
            ]}
            onPress={() => {
              /*  */
            }}
          >
            <Text style={styles.menuButtonLabel}>Reviews</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.btnPressed,
            ]}
            onPress={() => {
              /*  */
            }}
          >
            <Text style={styles.menuButtonLabel}>Collections</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuButton,
              styles.connectButton,
              pressed && styles.btnPressed,
            ]}
            onPress={openTwoFaInfoSheet}
          >
            <Text style={styles.connectButtonLabel}>Connect 2FA</Text>
          </Pressable>
        </View>

        <View style={styles.right}>
          <View style={styles.action}>
            <View style={styles.circle}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Text style={styles.avatarInitials}>
                    {(user?.profile?.username ?? "")
                      .trim()?.[0]
                      ?.toUpperCase() ??
                      user?.email?.[0]?.toUpperCase() ??
                      "U"}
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
              <Ionicons
                name="notifications-outline"
                size={24}
                color={colors.tint}
              />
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
              <MaterialCommunityIcons
                name="message-text-outline"
                size={24}
                color={colors.tint}
              />
            </View>
            <Text style={styles.label}>Feedback</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.action,
              pressed && styles.btnPressed,
            ]}
            onPress={handleLogoutPress}
          >
            <View style={styles.circle}>
              <Feather name="log-out" size={24} color={colors.error} />
            </View>
            <Text style={styles.label}>Log out</Text>
          </Pressable>
        </View>
      </View>

      <TwoFaInfoSheet
        visible={isTwoFaInfoVisible}
        onClose={closeTwoFaInfoSheet}
        userId={user?.id ?? null}
        onOtpCreated={handleTwoFaOtpCreated}
      />

      <TwoFaCodeSheet
        visible={isTwoFaCodeVisible}
        onClose={closeTwoFaCodeSheet}
        factorSid={twoFaFactorSid}
        userId={user?.id ?? null}
        onEnabled={handleTwoFaEnabled}
        bindingUri={twoFaBindingUri}
        bindingSecret={twoFaBindingSecret}
      />
    </>
  );
}

const styleCSS = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      flexDirection: "row",
      padding: 16,
      backgroundColor: colors.background,
    },

    left: {
      flex: 1,
      gap: 12,
    },

    right: {
      width: 96,
      alignItems: "center",
      gap: 18,
    },

    menuButton: {
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
      backgroundColor: colors.surface,
    },

    menuButtonLabel: {
      color: colors.textSecondary,
    },

    connectButton: {
      borderColor: colors.primary,
      backgroundColor: colors.background,
    },

    connectButtonLabel: {
      color: colors.primary,
      fontWeight: "600",
    },

    action: {
      alignItems: "center",
      gap: 6,
    },

    circle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },

    label: {
      fontSize: 12,
      color: colors.textMuted,
    },

    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },

    emptyStateText: {
      color: colors.textSecondary,
    },

    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
    },

    avatarPlaceholder: {
      backgroundColor: colors.avaPlaceholder,
      alignItems: "center",
      justifyContent: "center",
    },

    avatarInitials: {
      fontSize: 20,
      color: colors.avaText,
    },

    btnPressed: {
      opacity: 0.75,
      transform: [{ scale: 0.98 }],
    },

    btnDisabled: {
      opacity: 0.5,
    },
  });
