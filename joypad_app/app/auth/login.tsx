import TwoFaCodeSheet from "@/components/profile/TwoFaCodeSheet";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import LinkText from "@/components/ui/LinkText";
import TextField from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { Validators } from "@/constants/Validators";
import { UserContext } from "@/contexts/userContext";
import useColors from "@/hooks/useColors";
import { User } from "@/models/user";
import { Ionicons } from "@expo/vector-icons";
import { useForm } from "@tanstack/react-form";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useContext, useRef, useState } from "react";
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const LoginScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const { show } = useToast();
  const insets = useSafeAreaInsets();

  const { logIn, finish_login } = useContext(UserContext);

  const [isTwoFaSheetVisible, setIsTwoFaSheetVisible] = useState(false);
  const [pendingTwoFaFactorSid, setPendingTwoFaFactorSid] = useState<
    string | null
  >(null);
  const [pendingTwoFaUser, setPendingTwoFaUser] = useState<User | null>(null);

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      console.log("[2FA] Login form submitted", {
        email: value.email,
      });

      try {
        const response = (await logIn(value.email, value.password)) as any;

        console.log("[2FA] Login response received", {
          success: response?.success,
          hasOtpRedirect: !!response?.otp_redirect,
          hasUser: !!response?.user,
          userId: response?.user?.id,
          otpOn: response?.user?.settings?.otp_on,
          factorSid: response?.user?.settings?.factor_sid,
        });

        if (!response.success) {
          console.log("[2FA] Login failed", {
            error: response?.error?.message,
          });
          show(
            response.error?.message ?? "Invalid credentials. Please try again.",
            "error"
          );
          return;
        }

        Keyboard.dismiss();

        const loggedUser: User | null = response.user ?? null;

        if (response.otp_redirect && loggedUser) {
          console.log("[2FA] 2FA required for login", {
            userId: loggedUser.id,
            factorSid: loggedUser.settings?.factor_sid,
          });
          setPendingTwoFaUser(loggedUser);
          setPendingTwoFaFactorSid(loggedUser.settings?.factor_sid ?? null);
          setIsTwoFaSheetVisible(true);
          return;
        }

        console.log("[2FA] No 2FA required, proceeding with navigation", {
          userId: loggedUser?.id,
          hasOtpRedirect: !!response.otp_redirect,
        });

        handlePostLoginNavigation(loggedUser);
      } catch (error: any) {
        console.log("[2FA] Login error caught", {
          error: error?.message,
          stack: error?.stack,
        });
        show("An error occurred during login. Please try again.", "error");
      }
    },
  });

  const emailRef = useRef<TextInput | null>(null);
  const passwordRef = useRef<TextInput | null>(null);

  const handlePostLoginNavigation = useCallback(
    (loggedUser: User | null) => {
      if (!loggedUser) {
        show("Unable to load your account. Please try again.", "error");
        return;
      }

      if (!loggedUser.verified) {
        router.replace("/auth/check-email");
        return;
      }

      if (!loggedUser.profile_completed) {
        router.replace("/auth/personal-info");
        return;
      }

      router.replace("/(tabs)");
    },
    [router, show]
  );

  const handleTwoFaSheetClose = useCallback(() => {
    console.log("[2FA] 2FA sheet closed");
    setIsTwoFaSheetVisible(false);
    setPendingTwoFaFactorSid(null);
    setPendingTwoFaUser(null);
  }, []);

  const handleTwoFaVerification = useCallback(async () => {
    if (!pendingTwoFaUser) {
      console.log("[2FA] Verification failed: missing pending user");
      show("Something went wrong. Please sign in again.", "error");
      handleTwoFaSheetClose();
      return;
    }

    console.log(
      "[2FA] Starting finish_login after successful 2FA verification",
      {
        userId: pendingTwoFaUser.id,
      }
    );

    await finish_login(pendingTwoFaUser, false);

    const userToNavigate = pendingTwoFaUser;

    console.log("[2FA] 2FA verification completed, navigating user", {
      userId: userToNavigate.id,
      verified: userToNavigate.verified,
      profileCompleted: userToNavigate.profile_completed,
    });

    handleTwoFaSheetClose();
    handlePostLoginNavigation(userToNavigate);
  }, [
    finish_login,
    handlePostLoginNavigation,
    handleTwoFaSheetClose,
    pendingTwoFaUser,
    show,
  ]);

  const handleForgot = () => {
    router.push("/auth/forgot-password");
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        enableAutomaticScroll
        extraScrollHeight={insets.bottom + 180}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("@/assets/images/waving-hand.png")}
            style={[styles.logo, { backgroundColor: colors.tertiary }]}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          Welcome back!
        </Text>
        <Text style={[styles.muted, { color: colors.tertiary }]}>
          Please enter your email and password to continue.
        </Text>

        <Divider icon="person" style={{ marginTop: 40 }} />

        <View style={styles.centerWrap}>
          <Animated.View
            entering={FadeIn.duration(250)}
            exiting={FadeOut.duration(150)}
            style={styles.formCard}
          >
            <form.Field name="email" validators={Validators.email}>
              {(field) => (
                <TextField
                  value={field.state.value}
                  onChangeText={(text) => field.handleChange(text)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  errorText={field.state.meta.errors[0]}
                  onInvalid={() => field.setMeta((m) => ({ ...m }))}
                  placeholder="Email"
                  containerStyle={styles.control}
                  returnKeyType="next"
                  blurOnSubmit={false}
                  inputRef={emailRef}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
              )}
            </form.Field>

            <form.Field name="password" validators={Validators.password}>
              {(field) => (
                <TextField
                  value={field.state.value}
                  onChangeText={(text) => field.handleChange(text)}
                  autoCapitalize="none"
                  autoCorrect={false}
                  initialSecureEntry
                  errorText={field.state.meta.errors[0]}
                  onInvalid={() => field.setMeta((m) => ({ ...m }))}
                  placeholder="Password"
                  containerStyle={styles.control}
                  returnKeyType="done"
                  inputRef={passwordRef}
                  onSubmitEditing={() => form.handleSubmit().catch(() => {})}
                  renderEndAccessory={({ isSecure, toggleSecure }) => (
                    <TouchableOpacity
                      onPress={toggleSecure}
                      accessibilityRole="button"
                      accessibilityLabel={
                        isSecure ? "Show password" : "Hide password"
                      }
                      style={styles.iconButton}
                    >
                      <Ionicons
                        name={isSecure ? "eye-off" : "eye"}
                        size={20}
                        color={colors.tertiary}
                      />
                    </TouchableOpacity>
                  )}
                />
              )}
            </form.Field>

            <View style={styles.linkRight}>
              <LinkText onPress={handleForgot}>Forgot password?</LinkText>
            </View>

            <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
              {([canSubmit, submitting]) => (
                <Button
                  title={submitting ? "Signing in..." : "Sign in"}
                  onPress={() => {
                    console.log("[2FA] Sign in button pressed");
                    form.handleSubmit().catch((error) => {
                      console.log("[2FA] Form submit error", {
                        error: error?.message,
                      });
                    });
                  }}
                  disabled={!canSubmit}
                  loading={submitting}
                  size="lg"
                  style={styles.submit}
                  accessibilityLabel="Sign in"
                />
              )}
            </form.Subscribe>

            <View style={styles.linksRow}>
              <Text style={[styles.muted, { color: colors.tertiary }]}>
                No account?
              </Text>
              <LinkText onPress={() => router.replace("/auth/register")}>
                Register
              </LinkText>
            </View>
          </Animated.View>
        </View>
      </KeyboardAwareScrollView>

      <TwoFaCodeSheet
        visible={isTwoFaSheetVisible}
        onClose={handleTwoFaSheetClose}
        factorSid={pendingTwoFaFactorSid}
        userId={pendingTwoFaUser?.id ?? null}
        onVerified={handleTwoFaVerification}
      />
    </>
  );
};

export default LoginScreen;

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
    borderRadius: 16,
    padding: 20,
    gap: 4,
  },
  control: {
    marginTop: 6,
  },
  rowBetween: {
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  linksRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 10,
  },
  linkRight: {
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  muted: {
    fontSize: 14,
    textAlign: "center",
  },
  submit: {
    marginTop: 72,
  },
  iconButton: {
    marginLeft: 8,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  banner: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  bannerText: {
    fontSize: 14,
    flex: 1,
  },
  successCard: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  successTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
    textAlign: "center",
  },
});
