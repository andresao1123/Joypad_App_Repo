import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { User } from "@/models/user";
import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export type TwoFaOtpCreationResult = {
  user: User | null;
  factorSid: string;
  bindingUri: string | null;
  bindingSecret: string | null;
};

type TwoFaInfoSheetProps = {
  visible: boolean;
  onClose: () => void;
  userId: string | null;
  onOtpCreated: (result: TwoFaOtpCreationResult) => void;
};

const TwoFaInfoSheet = ({
  visible,
  onClose,
  userId,
  onOtpCreated,
}: TwoFaInfoSheetProps) => {
  const colors = useColors();
  const { show } = useToast();

  const [isActivating, setIsActivating] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleClose = useCallback(() => {
    setIsActivating(false);

    onClose();
  }, [onClose]);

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

      console.log("TwoFaInfoSheet createOtp response", response);

      if (!response || !response.success) {
        const message =
          response?.message ?? "Failed to start two factor authentication.";
        show(message, "error");
        return;
      }

      const factorSid = response.factor?.sid ?? response.factor_sid ?? null;

      if (!factorSid) {
        show(
          "Could not prepare two factor authentication. Try again.",
          "error"
        );
        return;
      }

      const result: TwoFaOtpCreationResult = {
        user: response.user ?? null,
        factorSid,
        bindingUri: response.factor?.binding?.uri ?? null,
        bindingSecret: response.factor?.binding?.secret ?? null,
      };

      onOtpCreated(result);
      handleClose();
    } catch (error: any) {
      console.error("TwoFaInfoSheet createOtp error", error);
      const message =
        error?.message ?? "Failed to start two factor authentication.";
      show(message, "error");
    } finally {
      setIsActivating(false);
    }
  }, [handleClose, onOtpCreated, show, userId]);

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      maxHeightPercent={0.52}
    >
      <View style={styles.container}>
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
          title="Activate 2FA"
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
      </View>
    </BottomSheet>
  );
};

export default TwoFaInfoSheet;

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      gap: 24,
      paddingBottom: 16,
    },
    header: {
      gap: 12,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    steps: {
      gap: 8,
      padding: 16,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },
    stepText: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
  });
