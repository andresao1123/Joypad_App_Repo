import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/Button";
import { Validators } from "@/constants/Validators";
import useColors from "@/hooks/useColors";
import { Ionicons } from "@expo/vector-icons";
import { useForm } from "@tanstack/react-form";
import { useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  TextInput,
  Keyboard,
} from "react-native";

type ComposerMode = "create" | "reply" | "edit";

interface AnswerComposerInputProps {
  mode: ComposerMode;
  isVisible: boolean;
  onSubmit: (payload: { content: string }) => Promise<void>;
  onClose: () => void;
  isSubmitting?: boolean;
  contextLabel?: string;
  initialContent?: string;
  shouldAutoExpand?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
  showCollapsedSubmit?: boolean;
}

export default function AnswerComposerInput({
  mode,
  isVisible,
  onSubmit,
  onClose,
  isSubmitting,
  contextLabel,
  initialContent,
  shouldAutoExpand = false,
  onExpandedChange,
  showCollapsedSubmit = false,
}: AnswerComposerInputProps) {
  const colors = useColors();
  const [isExpanded, setIsExpanded] = useState(shouldAutoExpand);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    onExpandedChange?.(isExpanded);
  }, [isExpanded, onExpandedChange]);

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
      Keyboard.dismiss();
      formApi.reset();
      setIsExpanded(false);
    },
  });

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    form.setFieldValue("content", initialContent ?? "");

    if (shouldAutoExpand) {
      setIsExpanded(true);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [isVisible, initialContent, form, mode, shouldAutoExpand]);

  const handleExpand = () => {
    setIsExpanded(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  if (!isVisible) {
    return null;
  }

  const titleMap: Record<ComposerMode, string> = {
    create: "Share your thoughts",
    reply: "Reply",
    edit: "Update your answer",
  };
  const shouldShowCollapsedSubmit = showCollapsedSubmit && !isExpanded;

  const getSubmitLabel = () => {
    if (isSubmitting) {
      if (mode === "edit") {
        return "Updating...";
      }

      if (mode === "reply") {
        return "Replying...";
      }

      return "Posting...";
    }

    if (mode === "edit") {
      return "Update";
    }

    if (mode === "reply") {
      return "Reply";
    }

    return "Post";
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceBorder,
          borderColor: colors.tertiary,
        },
      ]}
    >
      {contextLabel && (
        <View style={styles.contextSection}>
          <Ionicons
            name="arrow-forward"
            size={14}
            color={colors.tertiary}
            style={{ marginRight: 6 }}
          />
          <ThemedText
            style={[styles.contextLabel, { color: colors.tertiary }]}
            numberOfLines={1}
          >
            {contextLabel}
          </ThemedText>
        </View>
      )}

      <form.Field name="content" validators={Validators.minLength(4, "Answer")}>
        {(field) => {
          const trimmedValue = field.state.value.trim();
          const hasContent = trimmedValue.length > 0;
          const shouldShowInlineSubmit = shouldShowCollapsedSubmit && hasContent;

          return (
            <View>
              <Pressable
                onPress={handleExpand}
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: isExpanded
                      ? colors.background
                      : colors.secondary,
                    borderColor: isExpanded ? colors.primary : "transparent",
                    borderWidth: isExpanded ? 1 : 0,
                    minHeight: isExpanded ? 120 : 44,
                  },
                ]}
              >
                <View style={styles.inputContent}>
                  <TextInput
                    ref={inputRef}
                    value={field.state.value}
                    onChangeText={(text) => field.handleChange(text)}
                    placeholder={titleMap[mode]}
                    placeholderTextColor={colors.tertiary}
                    multiline={isExpanded}
                    numberOfLines={isExpanded ? 6 : 1}
                    textAlignVertical={isExpanded ? "top" : "center"}
                    editable={true}
                    pointerEvents="auto"
                    style={[
                      styles.input,
                      {
                        color: colors.text,
                        paddingVertical: isExpanded ? 12 : 0,
                      },
                    ]}
                  />

                  {shouldShowInlineSubmit ? (
                    <form.Subscribe selector={(state) => state.canSubmit}>
                      {(canSubmit) => (
                        <Pressable
                          onPress={() => form.handleSubmit().catch(() => {})}
                          disabled={!canSubmit || isSubmitting}
                          style={({ pressed }) => [
                            styles.inlineSubmitButton,
                            {
                              backgroundColor: isSubmitting
                                ? colors.tertiary
                                : colors.primary,
                              opacity: pressed ? 0.8 : 1,
                            },
                          ]}
                        >
                          <Ionicons
                            name="send"
                            size={16}
                            color={colors.secondary}
                          />
                        </Pressable>
                      )}
                    </form.Subscribe>
                  ) : null}
                </View>
              </Pressable>

              {hasContent && field.state.meta.errors[0] ? (
                <ThemedText style={[styles.errorText, { color: colors.error }]}>
                  {field.state.meta.errors[0]}
                </ThemedText>
              ) : null}

              {isExpanded ? (
                <View style={styles.actionsContainer}>
                  <Pressable
                    onPress={() => {
                      setIsExpanded(false);
                      form.reset();
                      onClose();
                    }}
                    style={({ pressed }) => [
                      styles.cancelButton,
                      {
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <ThemedText style={{ color: colors.error, fontSize: 14 }}>
                      Cancel
                    </ThemedText>
                  </Pressable>

                  {hasContent ? (
                    <form.Subscribe selector={(state) => state.canSubmit}>
                      {(canSubmit) => (
                        <Button
                          title={getSubmitLabel()}
                          onPress={() => form.handleSubmit().catch(() => {})}
                          disabled={!canSubmit || isSubmitting}
                          loading={isSubmitting}
                          size="sm"
                          style={[styles.submitButton, { flex: 1 }]}
                        />
                      )}
                    </form.Subscribe>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        }}
      </form.Field>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },

  contextSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  contextLabel: {
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },

  inputWrapper: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: "center",
  },

  inputContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  input: {
    fontSize: 15,
    flex: 1,
    paddingHorizontal: 0,
  },

  errorText: {
    fontSize: 12,
    marginTop: 6,
  },

  actionsContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    alignItems: "center",
  },

  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minHeight: 36,
    justifyContent: "center",
    alignItems: "center",
  },

  submitButton: {
    height: 44,
    borderRadius: 10,
  },

  inlineSubmitButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
});

