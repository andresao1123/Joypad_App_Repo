import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import LinkText from "@/components/ui/LinkText";
import TextField from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { Validators } from "@/constants/Validators";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { Ionicons } from "@expo/vector-icons";
import { useForm } from "@tanstack/react-form";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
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

const ResetPasswordScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const { show } = useToast();
  const insets = useSafeAreaInsets();

  const { user_id } = useLocalSearchParams<{
    user_id: string;
  }>();

  const form = useForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      try {
        const res = await authenticatedFetch("/auth/change-password", {
          method: "POST",
          body: {
            newPassword: value.newPassword,
            user_id: user_id,
          },
        });

        if (!res.success) {
          show("Unable to reset password. Please try again", "error");
          return;
        }

        show("Password updated successfully", "success");

        Keyboard.dismiss();

        router.replace("/auth/login");
        return;
      } catch (error: any) {
        show(
          error?.message ?? "Unable to reset password. Please try again.",
          "error"
        );
      }
    },
  });

  const newPasswordRef = useRef<TextInput | null>(null);
  const confirmPasswordRef = useRef<TextInput | null>(null);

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
      <View style={styles.logoContainer}>
        <Image
          source={require("@/assets/images/lock.png")}
          style={[styles.logo, { backgroundColor: colors.tertiary }]}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Reset your password
      </Text>
      <Text style={[styles.muted, { color: colors.tertiary }]}>
        Create a new password for your account.
      </Text>

      <Divider icon="lock-closed" style={{ marginTop: 40 }} />

      <View style={styles.centerWrap}>
        <Animated.View
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(150)}
          style={styles.formCard}
        >
          <form.Field name="newPassword" validators={Validators.password}>
            {(field) => (
              <TextField
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                autoCapitalize="none"
                autoCorrect={false}
                initialSecureEntry
                errorText={field.state.meta.errors[0]}
                onInvalid={() => field.setMeta((m) => ({ ...m }))}
                placeholder="New password"
                containerStyle={styles.control}
                returnKeyType="next"
                inputRef={newPasswordRef}
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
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

          <form.Field
            name="confirmPassword"
            validators={Validators.combine(
              Validators.required("Confirm password"),
              {
                onChange: ({ value }: { value: string }) =>
                  value !== form.state.values.newPassword
                    ? "Passwords do not match"
                    : undefined,
              }
            )}
          >
            {(field) => (
              <TextField
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                autoCapitalize="none"
                autoCorrect={false}
                initialSecureEntry
                errorText={field.state.meta.errors[0]}
                onInvalid={() => field.setMeta((m) => ({ ...m }))}
                placeholder="Confirm password"
                containerStyle={styles.control}
                returnKeyType="done"
                inputRef={confirmPasswordRef}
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

          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, submitting]) => (
              <Button
                title={submitting ? "Updating..." : "Update password"}
                onPress={() => form.handleSubmit().catch(() => {})}
                disabled={!canSubmit}
                loading={submitting}
                size="lg"
                style={styles.submit}
                accessibilityLabel="Update password"
              />
            )}
          </form.Subscribe>

          <View style={styles.linksRow}>
            <Text style={[styles.muted, { color: colors.tertiary }]}>
              Remembered your password?
            </Text>
            <LinkText onPress={() => router.replace("/auth/login")}>
              Go to login
            </LinkText>
          </View>
        </Animated.View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default ResetPasswordScreen;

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
  iconButton: {
    marginLeft: 8,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  linksRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 10,
  },
});
