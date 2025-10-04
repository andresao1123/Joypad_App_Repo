import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import TextField from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { Validators } from "@/constants/Validators";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { Ionicons } from "@expo/vector-icons";
import { useForm } from "@tanstack/react-form";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useRef } from "react";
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

const ForgotPasswordScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const { show } = useToast();
  const insets = useSafeAreaInsets();
  const otpType = "email";

  const form = useForm({
    defaultValues: {
      email: "",
    },
    onSubmit: async ({ value }) => {
      const res = await authenticatedFetch("/auth/forgot-password", {
        method: "POST",
        body: {
          email: value.email,
        },
      });

      if (!res.success) {
        console.error("Forgot password request failed:", res.error);
        return;
      }

      Keyboard.dismiss();

      console.log("Navigating to OTP screen with email:", value.email);

      router.replace({
        pathname: "/auth/otp",
        params: { userEmail: value.email, verificationType: otpType },
      });
      return;
    },
  });

  const emailRef = useRef<TextInput | null>(null);

  return (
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
      <TouchableOpacity
        onPress={() => router.replace("/auth/login")}
        accessibilityRole="button"
        accessibilityLabel="Go back to login"
        style={[styles.backButton, { top: insets.top + 12 }]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Image
          source={require("@/assets/images/lock.png")}
          style={[styles.logo, { backgroundColor: colors.tertiary }]}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Forgot password
      </Text>
      <Text style={[styles.muted, { color: colors.tertiary }]}>
        Enter your recovery email to get a verification code.
      </Text>

      <Divider icon="lock-closed" style={{ marginTop: 40 }} />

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
                placeholder="Recovery email"
                containerStyle={styles.control}
                returnKeyType="done"
                inputRef={emailRef}
                onSubmitEditing={() => form.handleSubmit().catch(() => {})}
              />
            )}
          </form.Field>

          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, submitting]) => (
              <Button
                title={submitting ? "Sending..." : "Send code"}
                onPress={() => form.handleSubmit().catch(() => {})}
                disabled={!canSubmit}
                loading={submitting}
                size="lg"
                style={styles.submit}
                accessibilityLabel="Send code"
              />
            )}
          </form.Subscribe>
        </Animated.View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default ForgotPasswordScreen;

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
  muted: {
    fontSize: 14,
    textAlign: "center",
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
