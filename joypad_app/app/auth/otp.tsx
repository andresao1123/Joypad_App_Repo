import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import { useToast } from "@/components/ui/Toast";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { OtpInput } from "react-native-otp-entry";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const OtpScreen = () => {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { show } = useToast();

  const { userEmail, verificationType = "email" } = useLocalSearchParams<{
    userEmail: string;
    verificationType?: string;
  }>();

  const [otpCode, setOtpCode] = useState("");
  const [hasOtpError, setHasOtpError] = useState(false);

  const isOtpFilled = useMemo(() => otpCode.length >= 4, [otpCode]);

  const verifyOtpCode = async () => {
    if (!isOtpFilled) return;

    if (verificationType === "email") {
      const response = await authenticatedFetch(
        "/auth/verify-recover-password-code",
        {
          method: "POST",
          body: { code: otpCode, email: userEmail },
        }
      );

      if (!response.success) {
        setHasOtpError(true);
        const toastMessage = response.message ?? "Invalid verification code";
        show(toastMessage, "error");
        return;
      }

      router.replace({
        pathname: "/auth/reset-password",
        params: { user_id: response.user_id },
      });
      return;
    } else {
      //TODO handle phone verification
    }
  };

  const otpTheme = useMemo(() => {
    const baseTheme = {
      containerStyle: { gap: 16 },
      pinCodeContainerStyle: {
        borderWidth: 1,
        borderRadius: 14,
        borderColor: colors.tertiary,
        backgroundColor: colors.background,
      },
      focusedPinCodeContainerStyle: {
        borderColor: colors.primary,
      },
      filledPinCodeContainerStyle: {
        borderColor: colors.primary,
      },
      pinCodeTextStyle: { color: colors.text, fontSize: 18 },
      placeholderTextStyle: { color: colors.tertiary },
      focusStickStyle: { backgroundColor: colors.primary },
    } as const;

    if (hasOtpError) {
      (baseTheme.pinCodeContainerStyle as any).borderColor = colors.error;
      (baseTheme.focusedPinCodeContainerStyle as any).borderColor =
        colors.error;
      (baseTheme.filledPinCodeContainerStyle as any).borderColor = colors.error;
      (baseTheme.placeholderTextStyle as any).color = colors.error;
      (baseTheme.focusStickStyle as any).backgroundColor = colors.error;
    }

    return baseTheme as unknown as any;
  }, [colors, hasOtpError]);

  return (
    <KeyboardAwareScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={insets.bottom + 120}
      bounces={false}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        onPress={() => router.replace("/auth/forgot-password")}
        accessibilityRole="button"
        accessibilityLabel="Go back to forgot password"
        style={[styles.backButton, { top: insets.top + 12 }]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Image
          source={
            verificationType === "email"
              ? require("@/assets/images/mail.png")
              : require("@/assets/images/mail.png")
          } //TODO change icon for phone
          style={[styles.logo, { backgroundColor: colors.tertiary }]}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        {verificationType === "email"
          ? "Verify your email"
          : "Verify your phone number"}
      </Text>
      <Text style={[styles.muted, { color: colors.tertiary }]}>
        {verificationType === "email"
          ? "Enter the 4-digit code sent to your email address."
          : "Enter the 6-digit code from your authenthicator app."}
      </Text>

      <Divider icon="lock-closed" style={{ marginTop: 40 }} />

      <View style={styles.centerWrap}>
        <Animated.View
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(150)}
          style={styles.formCard}
        >
          <View style={styles.otpContainer}>
            {verificationType === "email" ? (
              <OtpInput
                numberOfDigits={4}
                autoFocus
                focusColor={colors.primary}
                type="numeric"
                onTextChange={(text) => {
                  setOtpCode(text);
                  if (hasOtpError) setHasOtpError(false);
                }}
                onFilled={(text) => {
                  setOtpCode(text);
                  if (hasOtpError) setHasOtpError(false);
                }}
                theme={otpTheme}
              />
            ) : (
              <OtpInput
                numberOfDigits={6}
                autoFocus
                focusColor={colors.primary}
                type="numeric"
                onTextChange={(text) => {
                  setOtpCode(text);
                  if (hasOtpError) setHasOtpError(false);
                }}
                onFilled={(text) => {
                  setOtpCode(text);
                  if (hasOtpError) setHasOtpError(false);
                }}
                theme={otpTheme}
              />
            )}
          </View>

          <Button
            title="Continue"
            onPress={verifyOtpCode}
            disabled={!isOtpFilled}
            size="lg"
            style={styles.submit}
            accessibilityLabel="Continue"
          />
        </Animated.View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default OtpScreen;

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
    alignItems: "center",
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
  muted: {
    fontSize: 14,
    textAlign: "center",
  },
  otpContainer: {
    alignSelf: "center",
    width: 252,
    marginTop: 6,
  },
  submit: {
    marginTop: 72,
  },
  backButton: {
    position: "absolute",
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
});
