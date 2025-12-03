import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { OtpInput } from "react-native-otp-entry";

type TwoFaCodeSheetProps = {
  visible: boolean;
  onClose: () => void;
  factorSid: string | null;
  userId: string | null;
  onVerified: () => void | Promise<void>;
};

const TwoFaCodeSheet = ({
  visible,
  onClose,
  factorSid,
  userId,
  onVerified,
}: TwoFaCodeSheetProps) => {
  const colors = useColors();
  const { show } = useToast();

  const [otpValue, setOtpValue] = useState("");
  const [hasOtpError, setHasOtpError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setOtpValue("");
    setHasOtpError(false);
    setIsSubmitting(false);
  }, []);

  useEffect(() => {
    if (!visible) {
      resetState();
    } else {
      console.log("[2FA] 2FA code sheet opened", {
        userId,
        factorSid,
      });
    }
  }, [resetState, visible, userId, factorSid]);

  const handleBlockedClose = useCallback(() => {
    return;
  }, []);

  const handleCodeChanged = useCallback(
    (code: string) => {
      setOtpValue(code);

      if (code.length === 6) {
        console.log("[2FA] OTP code entered (6 digits)");
      }

      if (hasOtpError) {
        setHasOtpError(false);
      }
    },
    [hasOtpError]
  );

  const handleSubmit = useCallback(async () => {
    if (!isOtpComplete) {
      console.log("[2FA] Submit attempted with incomplete OTP code");
      setHasOtpError(true);
      return;
    }

    if (!factorSid || !userId) {
      console.log("[2FA] Submit failed: missing factorSid or userId", {
        hasFactorSid: !!factorSid,
        hasUserId: !!userId,
      });
      setHasOtpError(true);
      show("Unable to verify the code. Please sign in again.", "error");
      return;
    }

    console.log("[2FA] Submitting OTP code for verification", {
      userId,
      factorSid,
      codeLength: otpValue.length,
    });

    setIsSubmitting(true);

    try {
      if (hasOtpError) {
        setHasOtpError(false);
      }

      const response = await authenticatedFetch("/settings/check-otp", {
        method: "POST",
        body: {
          user_id: userId,
          factor_sid: factorSid,
          code: otpValue,
        },
      });

      if (!response || !response.success) {
        console.log("[2FA] OTP verification failed", {
          userId,
          factorSid,
          error: response?.message,
        });
        setHasOtpError(true);

        const message = response?.message ?? "Invalid verification code. Try again.";
        show(message, "error");
        return;
      }

      console.log("[2FA] OTP verification successful", {
        userId,
        factorSid,
      });

      await Promise.resolve(onVerified());

      show("Authenticator code accepted", "success");
      resetState();
      onClose();
    } catch (error: any) {
      console.log("[2FA] OTP verification error", {
        userId,
        factorSid,
        error: error?.message,
      });
      setHasOtpError(true);

      const message = error?.message ?? "Failed to verify the authenticator code.";
      show(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  }, [factorSid, hasOtpError, isOtpComplete, onClose, onVerified, otpValue, resetState, show, userId]);

  return (
    <BottomSheet
      visible={visible}
      onClose={handleBlockedClose}
      maxHeightPercent={0.6}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Verify your authenticator code</Text>

          <Text style={styles.description}>
            Enter the six digit code generated by your authenticator app to finish signing in.
          </Text>
        </View>

        <View style={styles.otpWrapper}>
          <OtpInput
            numberOfDigits={6}
            autoFocus
            focusColor={colors.primary}
            type="numeric"
            theme={otpTheme}
            onFilled={handleCodeChanged}
            onTextChange={handleCodeChanged}
          />

          {hasOtpError ? (
            <Text style={styles.errorMessage}>
              Please enter a valid six digit code.
            </Text>
          ) : null}
        </View>

        <Button
          title={isSubmitting ? "Verifying..." : "Verify code"}
          onPress={handleSubmit}
          disabled={!isOtpComplete || isSubmitting}
          loading={isSubmitting}
          size="lg"
        />
      </View>
    </BottomSheet>
  );
};

export default TwoFaCodeSheet;

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      gap: 28,
      paddingBottom: 12,
    },
    header: {
      gap: 12,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    description: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    otpWrapper: {
      gap: 10,
      alignItems: "center",
    },
    errorMessage: {
      fontSize: 13,
      color: colors.error,
    },
  });
