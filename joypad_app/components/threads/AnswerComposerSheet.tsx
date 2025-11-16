import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { Validators } from "@/constants/Validators";
import useColors from "@/hooks/useColors";
import { useForm } from "@tanstack/react-form";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";

type ComposerMode = "create" | "reply" | "edit";

interface AnswerComposerSheetProps {
  visible: boolean;
  mode: ComposerMode;
  onClose: () => void;
  onSubmit: (payload: { content: string }) => Promise<void>;
  isSubmitting?: boolean;
  contextLabel?: string;
  initialContent?: string;
}

export default function AnswerComposerSheet({
  visible,
  mode,
  onClose,
  onSubmit,
  isSubmitting,
  contextLabel,
  initialContent,
}: AnswerComposerSheetProps) {
  const colors = useColors();

  const form = useForm({
    defaultValues: {
      content: "",
    },
    onSubmit: async ({ value, formApi }) => {
      const trimmed = value.content.trim();

      if (!trimmed) {
        return;
      }

      await onSubmit({ content: trimmed });
      formApi.reset();
    },
  });

  useEffect(() => {
    if (!visible) {
      return;
    }

    form.setFieldValue("content", initialContent ?? "");
  }, [visible, initialContent, form]);

  const titleMap: Record<ComposerMode, string> = {
    create: "Add an answer",
    reply: "Reply to thread",
    edit: "Edit your answer",
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} maxHeightPercent={0.65}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {titleMap[mode]}
        </Text>
        {contextLabel ? (
          <Text style={[styles.subtitle, { color: colors.tertiary }]}>
            {contextLabel}
          </Text>
        ) : null}
      </View>

      <form.Field name="content" validators={Validators.minLength(4, "Answer")}>
        {(field) => (
          <TextField
            value={field.state.value}
            onChangeText={(text) => field.handleChange(text)}
            placeholder="Share your perspective..."
            label="Message"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            errorText={field.state.meta.errors[0]}
            containerStyle={styles.fieldSpacing}
          />
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => {
          let buttonLabel = "Post answer";

          if (mode === "edit") {
            buttonLabel = "Update answer";
          } else if (mode === "reply") {
            buttonLabel = "Reply";
          }

          return (
            <Button
              title={buttonLabel}
              onPress={() => form.handleSubmit().catch(() => {})}
              disabled={!canSubmit || isSubmitting}
              loading={isSubmitting}
              style={styles.submitButton}
            />
          );
        }}
      </form.Subscribe>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
  },
  fieldSpacing: {
    marginBottom: 12,
  },
  submitButton: {
    marginTop: 12,
  },
});

