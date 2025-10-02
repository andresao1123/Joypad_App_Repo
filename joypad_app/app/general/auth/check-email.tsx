import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import { UserContext } from "@/contexts/userContext";
import { useSocket } from "@/helpers/socket";
import useColors from "@/hooks/useColors";
import { User } from "@/models/user";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useContext, useEffect } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const CheckEmailScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {user, setUser, logOut } = useContext(UserContext);
  const socket = useSocket();



  const handleOpenMailApp = async () => {
    const subject = encodeURIComponent("Your Joypad verification code");
    const mailtoUrl = `mailto:?subject=${subject}`;

    try {
      const canOpen = await Linking.canOpenURL(mailtoUrl);

      if (canOpen) {
        await Linking.openURL(mailtoUrl);
        return;
      }

      await WebBrowser.openBrowserAsync("https://mail.google.com");
    } catch {
      await WebBrowser.openBrowserAsync("https://mail.google.com");
    }
  };

  useEffect(() => {

    if (!socket) return;

    console.log("Setting up socket listener for emailVerified");

    socket.on("emailVerified", (data) => {
      const { success, user } = data;
      console.log(user);
      console.log("Navigating to (tabs)");
      setUser(user as User);
      router.replace("/general/(tabs)");
    });

    return () => {
      socket.off("emailVerified");
    };
  }, [socket]);


  return (
    <KeyboardAwareScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: insets.bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={insets.bottom + 120}
      bounces={false}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.logoContainer}>
        <Image
          source={require("@/assets/images/mail.png")}
          style={[styles.logo, { backgroundColor: colors.tertiary }]}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Check your email
      </Text>
      <Text style={[styles.muted, { color: colors.tertiary }]}>
        We sent a confirmation code to your email address. Enter it to verify
        your account.
      </Text>

      <Divider icon="mail" style={{ marginTop: 40 }} />

      <View style={styles.centerWrap}>
        <Animated.View
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(150)}
          style={styles.formCard}
        >
          <View style={styles.fillerWrap}>
            <Text style={[styles.infoText, { color: colors.tertiary }]}>
              If you did not receive the email, check your spam folder or try
              again shortly.
            </Text>
          </View>

          <View style={styles.actions}>
            <Button
              title="Open Mail app"
              onPress={handleOpenMailApp}
              size="lg"
              accessibilityLabel="Open mail app"
            />

            <Button
              title="Back to sign in"
              onPress={() => {
                logOut();
                router.replace("/general/auth/login");
              }}
              size="lg"
              variant="outlined"
              accessibilityLabel="Back to sign in"
            />
          </View>
        </Animated.View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default CheckEmailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
    paddingBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },
  centerWrap: {
    flex: 1,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
  formCard: {
    width: "100%",
    flex: 1,
    borderRadius: 16,
    padding: 20,
    gap: 4,
  },
  fillerWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  linksRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 10,
  },
  actions: {
    gap: 12,
  },
  muted: {
    fontSize: 14,
    textAlign: "center",
  },
  submit: {
    marginTop: 72,
  },
  infoText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
  },
});
