import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { Answer } from "@/models/answer";
import { Ionicons } from "@expo/vector-icons";
import { memo, useMemo } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

type VoteDirection = "up" | "down";

interface AnswerItemProps {
  answer: Answer;
  level?: number;
  onReply: (answer: Answer, level: number) => void;
  onEdit: (answer: Answer) => void;
  onDelete: (answer: Answer) => void;
  onVote: (answer: Answer, direction: VoteDirection) => void;
  currentUserId?: string;
}

function formatDisplayName(answer: Answer) {
  if (answer.creator?.profile?.username) {
    return answer.creator.profile.username;
  }

  if (answer.creator?.email) {
    return answer.creator.email;
  }

  if (answer.user?.profile?.username) {
    return answer.user.profile.username;
  }

  return "Anonymous gamer";
}

function AnswerItemComponent({
  answer,
  level = 0,
  onReply,
  onEdit,
  onDelete,
  onVote,
  currentUserId,
}: AnswerItemProps) {
  const colors = useColors();
  const isOwner = currentUserId === answer.creator_id;
  const canReply = level < 2;

  const displayName = useMemo(() => formatDisplayName(answer), [answer]);
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const timestamp = useMemo(() => {
    if (!answer.created_at) {
      return "Just now";
    }

    const createdAtDate = new Date(answer.created_at);
    return createdAtDate.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }, [answer.created_at]);

  const handleReply = () => {
    onReply(answer, level);
  };

  const handleEdit = () => {
    onEdit(answer);
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete answer",
      "Are you sure you want to remove this answer?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => onDelete(answer) },
      ]
    );
  };

  const handleVote = (direction: VoteDirection) => {
    onVote(answer, direction);
  };

  return (
    <View style={[styles.container, { marginLeft: level * 16 }]}>
      <View style={styles.row}>
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: colors.secondary,
              borderColor: colors.tertiary,
            },
          ]}
        >
          <ThemedText type="defaultSemiBold">{initials}</ThemedText>
        </View>

        <View style={styles.meta}>
          <ThemedText type="defaultSemiBold">{displayName}</ThemedText>
          <ThemedText style={[styles.metaSubtitle, { color: colors.tertiary }]}>
            {timestamp}
          </ThemedText>
        </View>
      </View>

      <ThemedText style={styles.comment}>{answer.comment ?? ""}</ThemedText>

      <View style={styles.actionsRow}>
        <View style={styles.voteRow}>
          <Pressable
            onPress={() => handleVote("up")}
            style={({ pressed }) => [
              styles.voteButton,
              {
                borderColor: colors.tertiary,
                backgroundColor: pressed ? colors.secondary : "transparent",
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Upvote answer"
          >
            <Ionicons name="arrow-up" size={16} color={colors.text} />
            <ThemedText style={styles.voteText}>{answer.up_votes}</ThemedText>
          </Pressable>

          <Pressable
            onPress={() => handleVote("down")}
            style={({ pressed }) => [
              styles.voteButton,
              {
                borderColor: colors.tertiary,
                backgroundColor: pressed ? colors.secondary : "transparent",
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Downvote answer"
          >
            <Ionicons name="arrow-down" size={16} color={colors.text} />
            <ThemedText style={styles.voteText}>{answer.down_votes}</ThemedText>
          </Pressable>
        </View>

        <View style={styles.inlineActions}>
          {canReply ? (
            <Pressable onPress={handleReply} style={styles.inlineAction}>
              <ThemedText style={{ color: colors.primary }}>Reply</ThemedText>
            </Pressable>
          ) : null}
          {isOwner ? (
            <>
              <Pressable onPress={handleEdit} style={styles.inlineAction}>
                <ThemedText style={{ color: colors.primary }}>Edit</ThemedText>
              </Pressable>
              <Pressable onPress={handleDelete} style={styles.inlineAction}>
                <ThemedText style={{ color: colors.error }}>Delete</ThemedText>
              </Pressable>
            </>
          ) : null}
        </View>
      </View>

      {answer.replies && answer.replies.length > 0
        ? answer.replies.map((reply) => (
            <AnswerItem
              key={reply.id}
              answer={reply}
              level={level + 1}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              onVote={onVote}
              currentUserId={currentUserId}
            />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  meta: {
    flex: 1,
  },
  metaSubtitle: {
    fontSize: 13,
  },
  comment: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  voteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  voteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  voteText: {
    fontSize: 14,
    fontWeight: "600",
  },
  inlineActions: {
    flexDirection: "row",
    gap: 12,
  },
  inlineAction: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
});

export const AnswerItem = memo(AnswerItemComponent);

