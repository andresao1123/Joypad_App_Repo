import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { User } from "@/models/user";
import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { OtpInput } from "react-native-otp-entry";

type TwoFaCodeSheetProps = {
  visible: boolean;
  onClose: () => void;
  factorSid: string | null;
  userId: string | null;
  onEnabled: (user: User) => void;
  bindingUri?: string | null;
  bindingSecret?: string | null;
};

const TwoFaCodeSheet = ({
  visible,
  onClose,
  factorSid,
  userId,
  onEnabled,
  bindingUri,
  bindingSecret,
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

  const handleClose = useCallback(() => {
    setOtpValue("");
    setHasOtpError(false);
    setIsSubmitting(false);

    onClose();
  }, [onClose]);

  const handleCodeChanged = useCallback(
    (code: string) => {
      setOtpValue(code);

      if (hasOtpError) {
        setHasOtpError(false);
      }
    },
    [hasOtpError]
  );

  const handleSubmit = useCallback(async () => {
    if (!isOtpComplete) {
      setHasOtpError(true);
      return;
    }

    if (!factorSid || !userId) {
      setHasOtpError(true);
      show("Unable to verify the code. Please restart the activation flow.", "error");
      return;
    }

    setIsSubmitting(true);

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

        const message = response?.message ?? "Invalid verification code. Try again.";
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

      const message = error?.message ?? "Failed to enable two factor authentication.";
      show(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  }, [factorSid, handleClose, hasOtpError, isOtpComplete, onEnabled, otpValue, show, userId]);

  let errorMessageComponent: React.ReactNode = null;

  if (hasOtpError) {
    errorMessageComponent = (
      <Text style={styles.errorMessage}>Please enter a valid six digit code.</Text>
    );
  }

  let bindingInfoComponent: React.ReactNode = null;

  if (bindingUri || bindingSecret) {
    bindingInfoComponent = (
      <View style={styles.bindingContainer}>
        <Text style={styles.bindingTitle}>Set up your authenticator</Text>

        {bindingUri ? (
          <Text style={styles.bindingValue} selectable>
            {bindingUri}
          </Text>
        ) : null}

        {bindingSecret ? (
          <Text style={styles.bindingValue} selectable>
            {bindingSecret}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      maxHeightPercent={0.66}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Enter authenticator code</Text>

          <Text style={styles.description}>
            Open your authenticator app, add Joypad if needed, and type the six digit code to finish enabling two factor authentication.
          </Text>
        </View>

        {bindingInfoComponent}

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

          {errorMessageComponent}
        </View>

        <Button
          title="Activate 2FA"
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
    bindingContainer: {
      gap: 12,
      padding: 16,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },
    bindingTitle: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.text,
    },
    bindingValue: {
      fontSize: 13,
      color: colors.textSecondary,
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
