import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import AnswerComposerInput from "@/components/threads/AnswerComposerInput";
import { AnswerItem } from "@/components/threads/AnswerItem";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { UserContext } from "@/contexts/userContext";
import {
  useDeleteAnswerMutation,
  usePostAnswerMutation,
  useRateAnswerMutation,
  useThreadAnswersQuery,
  useThreadDetailsQuery,
  useUpdateAnswerMutation,
} from "@/hooks/api/useThreads";
import useColors from "@/hooks/useColors";
import { Answer } from "@/models/answer";
import { Thread } from "@/models/thread";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useContext, useLayoutEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ComposerMode = "create" | "reply" | "edit";

interface ThreadParams {
  gameId?: string | string[];
  threadId?: string | string[];
  threadTitle?: string | string[];
  gameName?: string | string[];
}

export default function ThreadDetailScreen() {
  const rawParams = useLocalSearchParams();
  const params = rawParams as unknown as ThreadParams;

  const resolveParamValue = (value?: string | string[]) => {
    if (!value) {
      return undefined;
    }

    if (Array.isArray(value)) {
      return value[0];
    }

    return value;
  };

  const threadIdParam = resolveParamValue(params.threadId);
  const gameNameValue = resolveParamValue(params.gameName);
  const numericThreadId = Number(threadIdParam);
  const colors = useColors();
  const { user } = useContext(UserContext);
  const { show } = useToast();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();

  const [composerMode, setComposerMode] = useState<ComposerMode>("create");
  const [isComposerVisible, setIsComposerVisible] = useState(false);
  const [activeAnswer, setActiveAnswer] = useState<Answer | null>(null);

  const {
    data: threadData,
    isLoading: isThreadLoading,
    refetch: refetchThread,
  } = useThreadDetailsQuery(numericThreadId);

  const {
    data: answersData,
    isLoading: isAnswersLoading,
    refetch: refetchAnswers,
    isRefetching: isRefetchingAnswers,
  } = useThreadAnswersQuery(numericThreadId);

  const answers = answersData ?? [];

  const postAnswerMutation = usePostAnswerMutation({
    onSuccess: () => {
      show("Answer posted", "success");
    },
    onError: (error) => {
      show(error.message || "Unable to post answer", "error");
    },
  });

  const updateAnswerMutation = useUpdateAnswerMutation({
    onSuccess: () => {
      show("Answer updated", "success");
    },
    onError: (error) => {
      show(error.message || "Unable to update answer", "error");
    },
  });

  const deleteAnswerMutation = useDeleteAnswerMutation({
    onSuccess: () => {
      show("Answer deleted", "success");
    },
    onError: (error) => {
      show(error.message || "Unable to delete answer", "error");
    },
  });

  const rateAnswerMutation = useRateAnswerMutation({
    onError: (error) => {
      show(error.message || "Unable to rate answer", "error");
    },
  });

  const openComposer = (mode: ComposerMode, target?: Answer | null) => {
    setComposerMode(mode);
    setActiveAnswer(target ?? null);
    setIsComposerVisible(true);
  };

  const closeComposer = () => {
    setIsComposerVisible(false);
    setActiveAnswer(null);
  };

  const findAndAddReply = (
    answers: Answer[],
    parentId: number,
    newReply: Answer
  ): Answer[] => {
    return answers.map((answer) => {
      if (answer.id === parentId) {
        return {
          ...answer,
          replies: [...(answer.replies || []), newReply],
        };
      }
      if (answer.replies && answer.replies.length > 0) {
        return {
          ...answer,
          replies: findAndAddReply(answer.replies, parentId, newReply),
        };
      }
      return answer;
    });
  };

  const handleComposerSubmit = async ({ content }: { content: string }) => {
    if (!user?.id) {
      show("Please log in to participate", "error");
      return;
    }

    if (composerMode === "edit" && activeAnswer) {
      await updateAnswerMutation.mutateAsync({
        answerId: activeAnswer.id,
        content,
        userId: user.id,
      });
      await refetchAnswers();
    } else if (composerMode === "reply" && activeAnswer) {
      const result = await postAnswerMutation.mutateAsync({
        thread_id: numericThreadId,
        content,
        creator_id: user.id,
        answer_id: activeAnswer.id,
      });

      const currentAnswers = queryClient.getQueryData<Answer[]>([
        "threadAnswers",
        numericThreadId,
      ]);

      if (currentAnswers && result) {
        const updatedAnswers = findAndAddReply(
          currentAnswers,
          activeAnswer.id,
          result
        );
        queryClient.setQueryData(
          ["threadAnswers", numericThreadId],
          updatedAnswers
        );
      }
    } else {
      await postAnswerMutation.mutateAsync({
        thread_id: numericThreadId,
        content,
        creator_id: user.id,
        answer_id: null,
      });
      await refetchAnswers();
    }

    closeComposer();
  };

  const handleDeleteAnswer = async (answer: Answer) => {
    if (!user?.id) {
      show("Please log in to continue", "error");
      return;
    }

    await deleteAnswerMutation.mutateAsync({
      answerId: answer.id,
      userId: user.id,
      threadId: numericThreadId,
    });

    await refetchAnswers();
  };

  const handleVote = async (answer: Answer, direction: "up" | "down") => {
    await rateAnswerMutation.mutateAsync({
      answerId: answer.id,
      upVote: direction === "up",
      downVote: direction === "down",
      threadId: numericThreadId,
    });

    await refetchAnswers();
  };

  const handleRefresh = async () => {
    await Promise.all([refetchThread(), refetchAnswers()]);
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const renderThreadHeader = (thread?: Thread | null) => {
    if (!thread) {
      return null;
    }

    const title = thread.title || "Discussion";
    let categoriesSection = null;
    let commentSection = null;

    if (thread.categories && thread.categories.length > 0) {
      categoriesSection = (
        <View style={styles.categoriesRow}>
          {thread.categories.map((category) => (
            <View
              key={category.id}
              style={[
                styles.categoryBadge,
                {
                  backgroundColor: colors.secondary,
                },
              ]}
            >
              <ThemedText style={styles.categoryBadgeText}>
                {category.name}
              </ThemedText>
            </View>
          ))}
        </View>
      );
    }

    if (thread.comment) {
      commentSection = (
        <ThemedText style={styles.threadBody}>{thread.comment}</ThemedText>
      );
    }

    return (
      <View
        style={[
          styles.threadCard,
          {
            borderColor: colors.tertiary,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <View style={styles.threadMeta}>
          <ThemedText
            style={[styles.threadMetaText, { color: colors.tertiary }]}
          >
            {gameNameValue || "Game discussion"}
          </ThemedText>
        </View>

        <View style={styles.threadTitleRow}>
          <ThemedText style={styles.threadTitle} numberOfLines={3}>
            {title}
          </ThemedText>
        </View>

        <View
          style={[
            styles.threadDivider,
            { backgroundColor: colors.surfaceBorder },
          ]}
        />

        {categoriesSection}

        {commentSection}
      </View>
    );
  };

  const renderToolbarSubtitle = () => {
    if (!gameNameValue) {
      return null;
    }

    return (
      <ThemedText
        style={[styles.toolbarSubtitle, { color: colors.tertiary }]}
        numberOfLines={1}
      >
        {gameNameValue}
      </ThemedText>
    );
  };

  const isLoading = isThreadLoading || isAnswersLoading;
  const isMutating =
    postAnswerMutation.isPending ||
    updateAnswerMutation.isPending ||
    deleteAnswerMutation.isPending ||
    rateAnswerMutation.isPending;

  const composerContextLabel = useMemo(() => {
    if (composerMode === "reply" && activeAnswer) {
      return `Replying to ${
        activeAnswer.creator?.profile?.username ?? "this answer"
      }`;
    }
    if (composerMode === "edit") {
      return "Make sure your updates preserve the conversation history.";
    }
    return "Share insights, strategies, or questions to help others.";
  }, [composerMode, activeAnswer]);

  const keyboardVerticalOffset =
    Platform.OS === "ios" ? insets.top + 48 : insets.bottom;
  const shouldShowBottomComposer = !isComposerVisible && answers.length > 0;
  const composerBottomInset = insets.bottom > 0 ? insets.bottom : 12;
  const scrollContentPaddingBottom = shouldShowBottomComposer
    ? composerBottomInset + 260
    : composerBottomInset + 120;

  const handleGoBack = () => {
    navigation.goBack();
  };

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <View style={styles.screenBody}>
          <View
            style={[
              styles.toolbar,
              {
                borderBottomColor: colors.surfaceBorder,
                backgroundColor: colors.background,
              },
            ]}
          >
            <Pressable
              onPress={handleGoBack}
              style={({ pressed }) => [
                styles.toolbarButton,
                {
                  backgroundColor: colors.surface,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={18} color={colors.primary} />
            </Pressable>

            <View style={styles.toolbarTextContainer}>
              <ThemedText style={styles.toolbarTitle} numberOfLines={1}>
                {threadData?.title || "Discussion"}
              </ThemedText>

              {renderToolbarSubtitle()}
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: scrollContentPaddingBottom },
            ]}
            refreshControl={
              <RefreshControl
                refreshing={isRefetchingAnswers || isMutating}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {isLoading ? (
              <View style={styles.loadingState}>
                <ActivityIndicator size="large" color={colors.primary} />
                <ThemedText style={{ color: colors.tertiary }}>
                  Loading discussion...
                </ThemedText>
              </View>
            ) : (
              <>
                {renderThreadHeader(threadData)}

                <View
                  style={[
                    styles.answersHeader,
                    { borderBottomColor: colors.surfaceBorder },
                  ]}
                >
                  <ThemedText type="subtitle">Answers</ThemedText>
                  <ThemedText style={{ color: colors.tertiary }}>
                    {answers.length} replies
                  </ThemedText>
                </View>

                {answers.length === 0 ? (
                  <View style={styles.emptyAnswers}>
                    <ThemedText style={styles.emptyTitle}>
                      No answers yet
                    </ThemedText>
                    <ThemedText
                      style={[styles.emptySubtitle, { color: colors.tertiary }]}
                    >
                      Start the conversation with the first reply.
                    </ThemedText>

                    <Button
                      title="Write an answer"
                      onPress={() => openComposer("create")}
                      size="md"
                      style={styles.emptyAnswerButton}
                    />
                  </View>
                ) : null}

                {answers.map((answer) => (
                  <AnswerItem
                    key={answer.id}
                    answer={answer}
                    onReply={(target, level) => openComposer("reply", target)}
                    onEdit={(target) => openComposer("edit", target)}
                    onDelete={handleDeleteAnswer}
                    onVote={handleVote}
                    currentUserId={user?.id}
                    isReplyingTo={
                      composerMode === "reply" && activeAnswer?.id === answer.id
                    }
                    replyInputComponent={
                      composerMode === "reply" &&
                      activeAnswer?.id === answer.id ? (
                        <AnswerComposerInput
                          mode={composerMode}
                          isVisible={true}
                          onSubmit={handleComposerSubmit}
                          onClose={closeComposer}
                          isSubmitting={
                            postAnswerMutation.isPending ||
                            updateAnswerMutation.isPending
                          }
                          contextLabel={composerContextLabel}
                          initialContent=""
                          shouldAutoExpand={true}
                        />
                      ) : undefined
                    }
                  />
                ))}

                {isComposerVisible && composerMode === "create" && (
                  <AnswerComposerInput
                    mode={composerMode}
                    isVisible={true}
                    onSubmit={handleComposerSubmit}
                    onClose={closeComposer}
                    isSubmitting={
                      postAnswerMutation.isPending ||
                      updateAnswerMutation.isPending
                    }
                    contextLabel={composerContextLabel}
                    initialContent=""
                    shouldAutoExpand={true}
                  />
                )}

                {isComposerVisible &&
                  composerMode === "edit" &&
                  activeAnswer && (
                    <AnswerComposerInput
                      mode={composerMode}
                      isVisible={true}
                      onSubmit={handleComposerSubmit}
                      onClose={closeComposer}
                      isSubmitting={updateAnswerMutation.isPending}
                      contextLabel={composerContextLabel}
                      initialContent={activeAnswer.comment ?? ""}
                      shouldAutoExpand={true}
                    />
                  )}
              </>
            )}
          </ScrollView>

          {shouldShowBottomComposer ? (
            <View
              style={[
                styles.composerPrompt,
                {
                  backgroundColor: colors.surfaceBorder,
                  borderTopColor: colors.tertiary,
                  paddingBottom: composerBottomInset + 4,
                },
              ]}
            >
              <AnswerComposerInput
                mode="create"
                isVisible={true}
                onSubmit={handleComposerSubmit}
                onClose={() => {}}
                isSubmitting={postAnswerMutation.isPending}
                contextLabel="Share insights, strategies, or questions to help others."
                shouldAutoExpand={false}
                showCollapsedSubmit={true}
              />
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  screenBody: {
    flex: 1,
  },

  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },

  toolbarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  toolbarTextContainer: {
    flex: 1,
  },

  toolbarTitle: {
    fontSize: 18,
    fontWeight: "700",
  },

  toolbarSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 12,
  },

  loadingState: {
    paddingVertical: 80,
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
  },

  threadCard: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 18,
    marginTop: 12,
    borderWidth: 1,
  },

  threadMeta: {
    marginBottom: 6,
  },

  threadMetaText: {
    fontSize: 13,
    fontWeight: "500",
  },

  threadTitleRow: {
    marginBottom: 12,
  },

  threadTitle: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 26,
  },

  threadDivider: {
    height: 1,
    opacity: 0.4,
    marginBottom: 14,
  },

  categoriesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },

  categoryBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },

  threadBody: {
    fontSize: 14,
    lineHeight: 20,
  },

  answersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },

  emptyAnswers: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
    paddingHorizontal: 24,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  emptySubtitle: {
    textAlign: "center",
    fontSize: 13,
  },

  emptyAnswerButton: {
    marginTop: 8,
  },

  composerPrompt: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
