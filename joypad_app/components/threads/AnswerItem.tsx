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
  isReplyingTo?: boolean;
  replyInputComponent?: React.ReactNode;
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
  isReplyingTo,
  replyInputComponent,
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

  const handleMenuPress = () => {
    const options = ["Cancel"];
    const destructiveButtonIndex = undefined;
    let editIndex = undefined;
    let deleteIndex = undefined;

    if (isOwner) {
      editIndex = options.length;
      options.push("Edit");
      deleteIndex = options.length;
      options.push("Delete");
    }

    Alert.alert("Options", undefined, [
      ...options.map((option, index) => ({
        text: option,
        onPress: () => {
          if (index === editIndex) {
            handleEdit();
          } else if (index === deleteIndex) {
            handleDelete();
          }
        },
        style: index === deleteIndex ? ("destructive" as const) : ("default" as const),
      })),
    ]);
  };

  return (
    <View style={[styles.container, { marginLeft: level * 16 }]}>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: colors.secondary,
                borderColor: colors.tertiary,
              },
            ]}
          >
            <ThemedText style={styles.avatarText}>{initials}</ThemedText>
          </View>

          <View style={styles.headerInfo}>
            <View style={styles.nameRow}>
              <ThemedText
                type="defaultSemiBold"
                style={styles.username}
              >
                {displayName}
              </ThemedText>
              <ThemedText style={[styles.timestamp, { color: colors.tertiary }]}>
                {timestamp}
              </ThemedText>
            </View>
          </View>

          {isOwner && (
            <Pressable onPress={handleMenuPress} style={styles.menuButton}>
              <Ionicons name="ellipsis-horizontal" size={18} color={colors.tertiary} />
            </Pressable>
          )}
        </View>

        <ThemedText style={styles.comment}>{answer.comment ?? ""}</ThemedText>

        <View
          style={[
            styles.actionsRow,
            { borderTopColor: colors.tertiary },
          ]}
        >
          <Pressable
            onPress={() => handleVote("up")}
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel="Upvote answer"
          >
            <Ionicons name="arrow-up" size={16} color={colors.tertiary} />
            <ThemedText style={[styles.actionText, { color: colors.tertiary }]}>
              {answer.up_votes}
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => handleVote("down")}
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel="Downvote answer"
          >
            <Ionicons name="arrow-down" size={16} color={colors.tertiary} />
            <ThemedText style={[styles.actionText, { color: colors.tertiary }]}>
              {answer.down_votes}
            </ThemedText>
          </Pressable>

          {canReply ? (
            <Pressable onPress={handleReply} style={styles.action}>
              <Ionicons name="chatbubble-outline" size={16} color={colors.tertiary} />
              <ThemedText style={[styles.actionText, { color: colors.tertiary }]}>
                Reply
              </ThemedText>
            </Pressable>
          ) : null}
        </View>
      </View>

      {isReplyingTo && replyInputComponent && (
        <View style={styles.replyInputSection}>
          {replyInputComponent}
        </View>
      )}

      <View
        style={[
          styles.divider,
          { backgroundColor: colors.tertiary },
        ]}
      />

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
    backgroundColor: "transparent",
  },

  content: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  topRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
    borderWidth: 1,
  },

  avatarText: {
    fontSize: 12,
    fontWeight: "600",
  },

  headerInfo: {
    flex: 1,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  username: {
    fontSize: 14,
    fontWeight: "600",
  },

  timestamp: {
    fontSize: 12,
    fontWeight: "400",
  },

  comment: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "transparent",
    flexWrap: "wrap",
  },

  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  actionText: {
    fontSize: 12,
    fontWeight: "500",
  },

  divider: {
    height: 1,
    opacity: 0.1,
  },

  replyInputSection: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },

  menuButton: {
    padding: 4,
  },
});

export const AnswerItem = memo(AnswerItemComponent);


