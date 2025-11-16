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
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useContext, useLayoutEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

type ComposerMode = "create" | "reply" | "edit";

interface ThreadParams {
  gameId: string;
  threadId: string;
  threadTitle?: string;
  gameName?: string;
}

export default function ThreadDetailScreen() {
  const { threadId, gameName } = useLocalSearchParams<ThreadParams>();
  const numericThreadId = Number(threadId);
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
      title: threadData?.title || "Discussion",
      headerBackTitle: gameName || "Back",
      headerStyle: { backgroundColor: colors.background },
      headerTitleStyle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: "600",
      },
      headerTintColor: colors.primary,
    });
  }, [navigation, threadData?.title, gameName, colors]);

  const renderThreadHeader = (thread?: Thread | null) => {
    if (!thread) {
      return null;
    }

    return (
      <View style={[styles.threadCard, { borderColor: colors.tertiary }]}>
        <View style={styles.threadMeta}>
          <ThemedText style={[styles.threadMetaText, { color: colors.tertiary }]}>
            {gameName || "Game discussion"}
          </ThemedText>
        </View>

        <View style={styles.categoriesRow}>
          {thread.categories?.map((category) => (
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

        {thread.comment ? (
          <ThemedText style={styles.threadBody}>{thread.comment}</ThemedText>
        ) : null}
      </View>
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

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <View style={styles.screenBody}>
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

                <View style={styles.answersHeader}>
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
                      composerMode === "reply" && activeAnswer?.id === answer.id
                        ? (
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
                          )
                        : undefined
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

                {isComposerVisible && composerMode === "edit" && activeAnswer && (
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

  scroll: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },

  scrollContent: {
    paddingBottom: 80,
    flexGrow: 1,
  },

  loadingState: {
    paddingVertical: 80,
    alignItems: "center",
    gap: 12,
  },

  threadCard: {
    padding: 14,
    marginBottom: 18,
    marginTop: 12,
  },

  threadMeta: {
    marginBottom: 10,
  },

  threadMetaText: {
    fontSize: 13,
    fontWeight: "500",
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
  },

  emptyAnswers: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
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
