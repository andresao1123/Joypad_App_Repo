import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import useColors from "@/hooks/useColors";
import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { OtpInput } from "react-native-otp-entry";

type ConnectTwoFaSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit?: (otpValue: string) => void;
};

const ConnectTwoFaSheet = ({
  visible,
  onClose,
  onSubmit,
}: ConnectTwoFaSheetProps) => {
  const colors = useColors();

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

  const handleClose = useCallback(() => {
    setOtpValue("");
    setHasOtpError(false);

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

  const handleSubmit = useCallback(() => {
    if (!isOtpComplete) {
      setHasOtpError(true);
      return;
    }

    const submittedCode = otpValue;

    if (hasOtpError) {
      setHasOtpError(false);
    }

    if (onSubmit) {
      onSubmit(submittedCode);
    }

    handleClose();
  }, [handleClose, hasOtpError, isOtpComplete, onSubmit, otpValue]);

  let errorMessageComponent: React.ReactNode = null;

  if (hasOtpError) {
    errorMessageComponent = (
      <Text style={styles.errorMessage}>
        Please enter the complete six digit code.
      </Text>
    );
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      maxHeightPercent={0.56}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Connect two factor authentication</Text>

          <Text style={styles.description}>
            Secure your account with a six digit code from your authenticator
            app.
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

          {errorMessageComponent}
        </View>

        <Button
          title="Connect authenticator"
          onPress={handleSubmit}
          disabled={!isOtpComplete}
          size="lg"
        />
      </View>
    </BottomSheet>
  );
};

export default ConnectTwoFaSheet;

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      gap: 28,
      paddingBottom: 12,
    },
    header: {
      gap: 12,
    },
    indicator: {
      width: 48,
      height: 48,
      borderRadius: 24,
      opacity: 0.12,
      alignSelf: "flex-start",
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
