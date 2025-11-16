import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import AnswerComposerSheet from "@/components/threads/AnswerComposerSheet";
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
import { useLocalSearchParams } from "expo-router";
import { useContext, useMemo, useState } from "react";
import {
  ActivityIndicator,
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

  const handleComposerSubmit = async ({ content }: { content: string }) => {
    console.log("[ThreadDetail] handleComposerSubmit start", {
      composerMode,
      threadId: numericThreadId,
      contentPreview: content.slice(0, 32),
      activeAnswerId: activeAnswer?.id ?? null,
    });
    if (!user?.id) {
      show("Please log in to participate", "error");
      return;
    }

    if (composerMode === "edit" && activeAnswer) {
      const result = await updateAnswerMutation.mutateAsync({
        answerId: activeAnswer.id,
        content,
        userId: user.id,
      });
      console.log("[ThreadDetail] updateAnswer result", {
        id: result?.id,
        threadId: result?.thread_id,
      });
    } else {
      const result = await postAnswerMutation.mutateAsync({
        thread_id: numericThreadId,
        content,
        creator_id: user.id,
        answer_id:
          composerMode === "reply" && activeAnswer ? activeAnswer.id : null,
      });
      console.log("[ThreadDetail] postAnswer result", {
        id: result?.id,
        threadId: result?.thread_id,
        parentId: result?.answer_id ?? null,
      });
    }

    await refetchAnswers();
    console.log("[ThreadDetail] answers refetched");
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

  const renderThreadHeader = (thread?: Thread | null) => {
    if (!thread) {
      return null;
    }

    return (
      <View style={[styles.threadCard, { borderColor: colors.tertiary }]}>
        <ThemedText type="title" style={styles.threadTitle}>
          {thread.title}
        </ThemedText>
        <ThemedText style={[styles.threadMeta, { color: colors.tertiary }]}>
          {gameName || "Game discussion"}
        </ThemedText>
        <View style={styles.threadCategories}>
          {thread.categories?.map((category) => (
            <View
              key={category.id}
              style={[
                styles.categoryPill,
                {
                  backgroundColor: colors.secondary,
                  borderColor: colors.tertiary,
                },
              ]}
            >
              <ThemedText style={styles.categoryText}>
                {category.name}
              </ThemedText>
            </View>
          ))}
        </View>
        {thread.comment ? (
          <ThemedText style={styles.threadBody}>{thread.comment}</ThemedText>
        ) : null}
        <Button
          title="Reply"
          onPress={() => openComposer("create")}
          style={styles.replyButton}
        />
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

  return (
    <SafeScreen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingAnswers || isMutating}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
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
                  title="Share an answer"
                  onPress={() => openComposer("create")}
                />
              </View>
            ) : (
              answers.map((answer) => (
                <AnswerItem
                  key={answer.id}
                  answer={answer}
                  onReply={(target, level) => openComposer("reply", target)}
                  onEdit={(target) => openComposer("edit", target)}
                  onDelete={handleDeleteAnswer}
                  onVote={handleVote}
                  currentUserId={user?.id}
                />
              ))
            )}
          </>
        )}
      </ScrollView>

      <AnswerComposerSheet
        visible={isComposerVisible}
        mode={composerMode}
        onClose={closeComposer}
        onSubmit={handleComposerSubmit}
        isSubmitting={
          postAnswerMutation.isPending || updateAnswerMutation.isPending
        }
        contextLabel={composerContextLabel}
        initialContent={
          composerMode === "edit" ? activeAnswer?.comment ?? "" : ""
        }
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
  },
  loadingState: {
    paddingVertical: 80,
    alignItems: "center",
    gap: 12,
  },
  threadCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  threadTitle: {
    marginBottom: 4,
  },
  threadMeta: {
    marginBottom: 8,
  },
  threadCategories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  categoryPill: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
  },
  threadBody: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 16,
  },
  replyButton: {
    marginTop: 8,
  },
  answersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  emptyAnswers: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  emptySubtitle: {
    textAlign: "center",
  },
});
