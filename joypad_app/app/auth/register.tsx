import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import LinkText from "@/components/ui/LinkText";
import TextField from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { Validators } from "@/constants/Validators";
import { UserContext } from "@/contexts/userContext";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { Profile } from "@/models/profile";
import { User } from "@/models/user";
import { Ionicons } from "@expo/vector-icons";
import { useForm } from "@tanstack/react-form";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useContext, useRef } from "react";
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

const RegisterScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const { show } = useToast();
  const insets = useSafeAreaInsets();
  const { setUser } = useContext(UserContext);

  const form = useForm({
    defaultValues: {
      displayedName: "",
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      try {
        const user = {
          email: value.email,
          profile: {
            username: value.displayedName.trim(),
          } as Profile,
        } as User;

        const newUser = await authenticatedFetch("/auth/register", {
          method: "POST",
          body: { user, password: value.password },
        });

        if (!newUser.success) {
          show(
            newUser.error?.message ?? "Unable to register. Please try again.",
            "error"
          );

          return;
        }

        await setUser(newUser.user as User);

        Keyboard.dismiss();
        router.replace("/auth/check-email");
      } catch (error: any) {
        show(
          error?.message ?? "Unable to register. Please try again.",
          "error"
        );
      }
    },
  });

  const nameRef = useRef<TextInput | null>(null);
  const emailRef = useRef<TextInput | null>(null);
  const passwordRef = useRef<TextInput | null>(null);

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
          source={require("@/assets/images/clap.png")}
          style={[styles.logo, { backgroundColor: colors.tertiary }]}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Create your account
      </Text>
      <Text style={[styles.muted, { color: colors.tertiary }]}>
        Please enter your details to continue.
      </Text>

      <Divider icon="person" style={{ marginTop: 40 }} />

      <View style={styles.centerWrap}>
        <Animated.View
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(150)}
          style={styles.formCard}
        >
          <form.Field
            name="displayedName"
            validators={Validators.combine(
              Validators.required("Displayed name"),
              Validators.minLength(2, "Displayed name"),
              Validators.maxLength(50, "Displayed name")
            )}
          >
            {(field) => (
              <TextField
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                autoCapitalize="words"
                autoCorrect={false}
                errorText={field.state.meta.errors[0]}
                onInvalid={() => field.setMeta((m) => ({ ...m }))}
                placeholder="Displayed name"
                containerStyle={styles.control}
                returnKeyType="next"
                inputRef={nameRef}
                onSubmitEditing={() => emailRef.current?.focus()}
              />
            )}
          </form.Field>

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

          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, submitting]) => (
              <Button
                title={submitting ? "Creating..." : "Create account"}
                onPress={() => form.handleSubmit().catch(() => {})}
                disabled={!canSubmit}
                loading={submitting}
                size="lg"
                style={styles.submit}
                accessibilityLabel="Create account"
              />
            )}
          </form.Subscribe>

          <View style={styles.linksRow}>
            <Text style={[styles.muted, { color: colors.tertiary }]}>
              Already have an account?
            </Text>
            <LinkText onPress={() => router.replace("/auth/login")}>
              Sign in
            </LinkText>
          </View>
        </Animated.View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default RegisterScreen;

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
