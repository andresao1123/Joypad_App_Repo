import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import { useToast } from "@/components/ui/Toast";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { User } from "@/models/user";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { OtpInput } from "react-native-otp-entry";

type TwoFaInfoSheetProps = {
  visible: boolean;
  onClose: () => void;
  userId: string | null;
  onEnabled: (user: User) => void;
};

type TwoFaStep = "intro" | "setup";

const TwoFaInfoSheet = ({
  visible,
  onClose,
  userId,
  onEnabled,
}: TwoFaInfoSheetProps) => {
  const colors = useColors();
  const { show } = useToast();

  const [currentStep, setCurrentStep] = useState<TwoFaStep>("intro");
  const [isActivating, setIsActivating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCopyingBindingSecret, setIsCopyingBindingSecret] = useState(false);
  const [factorSid, setFactorSid] = useState<string | null>(null);
  const [bindingUri, setBindingUri] = useState<string | null>(null);
  const [bindingSecret, setBindingSecret] = useState<string | null>(null);
  const [otpValue, setOtpValue] = useState("");
  const [hasOtpError, setHasOtpError] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);
  const isOtpComplete = useMemo(() => otpValue.length === 6, [otpValue]);
  const otpTheme = useMemo(() => {
    const baseTheme: any = {
      containerStyle: { gap: 16 },
      pinCodeContainerStyle: {
        borderWidth: 1,
        borderRadius: 14,
        borderColor: colors.tertiary,
        backgroundColor: colors.surface,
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
    };

    if (hasOtpError) {
      baseTheme.pinCodeContainerStyle.borderColor = colors.error;
      baseTheme.focusedPinCodeContainerStyle.borderColor = colors.error;
      baseTheme.filledPinCodeContainerStyle.borderColor = colors.error;
      baseTheme.placeholderTextStyle.color = colors.error;
      baseTheme.focusStickStyle.backgroundColor = colors.error;
    }

    return baseTheme;
  }, [colors, hasOtpError]);

  const resetState = useCallback(() => {
    setCurrentStep("intro");
    setIsActivating(false);
    setIsVerifying(false);
    setFactorSid(null);
    setBindingUri(null);
    setBindingSecret(null);
    setOtpValue("");
    setHasOtpError(false);
  }, []);

  const handleClose = useCallback(() => {
    resetState();
    onClose();
  }, [onClose, resetState]);

  useEffect(() => {
    if (!visible) {
      resetState();
    }
  }, [resetState, visible]);

  useEffect(() => {
    if (!bindingSecret) {
      return;
    }

    console.log("Two factor setup key:", bindingSecret);
  }, [bindingSecret]);

  const handleActivatePress = useCallback(async () => {
    if (!userId) {
      show(
        "Unable to start two factor authentication. Please sign in again.",
        "error"
      );
      return;
    }

    setIsActivating(true);

    try {
      const response = await authenticatedFetch("/settings/create-otp", {
        method: "POST",
        body: {
          user_id: userId,
        },
      });

      if (!response || !response.success) {
        const message =
          response?.message ?? "Failed to start two factor authentication.";
        show(message, "error");
        return;
      }

      const nextFactorSid = response.factor?.sid ?? response.factor_sid ?? null;

      if (!nextFactorSid) {
        show(
          "Could not prepare two factor authentication. Try again.",
          "error"
        );
        return;
      }

      const nextBindingUri = response.factor?.binding?.uri ?? null;
      const nextBindingSecret = response.factor?.binding?.secret ?? null;

      setFactorSid(nextFactorSid);
      setBindingUri(nextBindingUri);
      setBindingSecret(nextBindingSecret);
      setCurrentStep("setup");
    } catch (error: any) {
      const message =
        error?.message ?? "Failed to start two factor authentication.";
      show(message, "error");
    } finally {
      setIsActivating(false);
    }
  }, [show, userId]);

  const handleOpenBindingUri = useCallback(async () => {
    if (!bindingUri) {
      return;
    }

    try {
      await Linking.openURL(bindingUri);
    } catch (error: any) {
      const message =
        error?.message ?? "Unable to open the authenticator link.";
      show(message, "error");
    }
  }, [bindingUri, show]);

  const handleOtpChange = useCallback(
    (value: string) => {
      setOtpValue(value);

      if (hasOtpError) {
        setHasOtpError(false);
      }
    },
    [hasOtpError]
  );

  const handleEnableOtp = useCallback(async () => {
    if (!isOtpComplete) {
      setHasOtpError(true);
      return;
    }

    if (!userId || !factorSid) {
      setHasOtpError(true);
      show(
        "Unable to verify the code. Please restart the activation flow.",
        "error"
      );
      return;
    }

    setIsVerifying(true);

    try {
      if (hasOtpError) {
        setHasOtpError(false);
      }

      const response = await authenticatedFetch("/settings/enable-otp", {
        method: "POST",
        body: {
          user_id: userId,
          factor_sid: factorSid,
          code: otpValue,
        },
      });

      if (!response || !response.success) {
        setHasOtpError(true);

        const message =
          response?.message ?? "Invalid verification code. Try again.";
        show(message, "error");
        return;
      }

      if (response.user) {
        onEnabled(response.user);
      }

      show("Two factor authentication enabled", "success");
      handleClose();
    } catch (error: any) {
      setHasOtpError(true);

      const message =
        error?.message ?? "Failed to enable two factor authentication.";
      show(message, "error");
    } finally {
      setIsVerifying(false);
    }
  }, [
    factorSid,
    handleClose,
    hasOtpError,
    isOtpComplete,
    onEnabled,
    otpValue,
    show,
    userId,
  ]);

  const handleCopyBindingSecret = useCallback(async () => {
    if (!bindingSecret) {
      return;
    }

    setIsCopyingBindingSecret(true);

    try {
      await Clipboard.setStringAsync(bindingSecret);
      show("Setup key copied to clipboard", "success");
    } catch (error: any) {
      const message = error?.message ?? "Unable to copy the setup key.";
      show(message, "error");
    } finally {
      setIsCopyingBindingSecret(false);
    }
  }, [bindingSecret, show]);

  let content: React.ReactNode = null;

  if (currentStep === "intro") {
    content = (
      <>
        <View style={styles.header}>
          <Text style={styles.title}>
            Why enable two factor authentication?
          </Text>

          <Text style={styles.subtitle}>
            Two factor authentication protects your Joypad account with a short
            code generated on your phone.
          </Text>
        </View>

        <View style={styles.steps}>
          <Text style={styles.stepText}>
            1. Activate 2FA to generate your Joypad authenticator key.
          </Text>

          <Text style={styles.stepText}>
            2. Add the key to your authenticator app such as Authy or Google
            Authenticator.
          </Text>

          <Text style={styles.stepText}>
            3. Enter the six digit code to finish the setup.
          </Text>
        </View>

        <Button
          title={isActivating ? "Connecting..." : "Connect 2FA"}
          onPress={handleActivatePress}
          loading={isActivating}
          disabled={isActivating}
          size="lg"
        />

        <Button
          title="Maybe later"
          onPress={handleClose}
          disabled={isActivating}
          variant="outlined"
          size="lg"
        />
      </>
    );
  } else {
    content = (
      <>
        <View style={styles.header}>
          <Text style={styles.title}>Pair Joypad with your authenticator</Text>

          <Text style={styles.subtitle}>
            Follow these steps to start generating Joypad security codes.
          </Text>
        </View>

        <View style={styles.guide}>
          <Text style={styles.guideItem}>
            1. Open Google Authenticator app.
          </Text>
          <Text style={styles.guideItem}>
            2. Add a new account and choose enter setup key.
          </Text>
          <Text style={styles.guideItem}>
            3. Use the link or key below to pair your Joypad account.
          </Text>
        </View>

        <View style={styles.bindingBox}>
          {bindingUri ? (
            <Button
              title="Open setup link"
              onPress={handleOpenBindingUri}
              disabled={isVerifying}
              variant="outlined"
              size="md"
              style={styles.bindingButton}
            />
          ) : null}

          {bindingUri && bindingSecret ? (
            <Divider icon="key" iconSize={18} />
          ) : null}

          {bindingSecret ? (
            <View style={styles.bindingSecretBox}>
              <Text style={styles.bindingSecretLabel}>
                Or manually using setup key
              </Text>
              <View style={styles.bindingSecretRow}>
                <Text style={styles.bindingSecretValue} selectable>
                  {bindingSecret}
                </Text>
                <Pressable
                  onPress={handleCopyBindingSecret}
                  disabled={isCopyingBindingSecret || isVerifying}
                  style={styles.copyButton}
                >
                  <Ionicons
                    name="copy-outline"
                    size={20}
                    color={colors.primary}
                  />
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.otpSection}>
          <Text style={styles.otpLabel}>
            Enter the six digit code from your authenticator app.
          </Text>

          <OtpInput
            numberOfDigits={6}
            autoFocus
            focusColor={colors.primary}
            type="numeric"
            theme={otpTheme}
            onFilled={handleOtpChange}
            onTextChange={handleOtpChange}
          />

          {hasOtpError ? (
            <Text style={styles.errorMessage}>
              Please enter a valid six digit code.
            </Text>
          ) : null}
        </View>

        <Button
          title={isVerifying ? "Verifying..." : "Enable 2FA"}
          onPress={handleEnableOtp}
          disabled={!isOtpComplete || isVerifying}
          loading={isVerifying}
          size="lg"
        />
      </>
    );
  }

  const maxHeightPercent = currentStep === "setup" ? 0.82 : 0.54;

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      maxHeightPercent={maxHeightPercent}
    >
      <View style={styles.container}>{content}</View>
    </BottomSheet>
  );
};

export default TwoFaInfoSheet;

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      gap: 16,
      paddingBottom: 12,
    },
    header: {
      gap: 8,
    },
    title: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.text,
      lineHeight: 24,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    steps: {
      gap: 6,
      padding: 12,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },
    stepText: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 16,
    },
    guide: {
      gap: 8,
      padding: 12,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },
    guideItem: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 17,
    },
    bindingBox: {
      gap: 10,
    },
    bindingButton: {
      height: 48,
    },
    bindingSecretBox: {
      gap: 6,
      padding: 12,
      paddingTop: 0,
    },
    bindingSecretLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.text,
      lineHeight: 16,
    },
    bindingSecretValue: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 16,
    },
    bindingSecretRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    copyButton: {
      padding: 4,
    },
    otpSection: {
      gap: 12,
      alignItems: "center",
    },
    otpLabel: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 18,
    },
    errorMessage: {
      fontSize: 12,
      color: colors.error,
      lineHeight: 16,
    },
  });
