import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { Thread } from "@/models/thread";
import { memo, useMemo } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface ThreadPreviewCardProps {
  thread: Thread;
  onPress?: (thread: Thread) => void;
}

function formatRelativeTime(dateInput?: Date) {
  if (!dateInput) {
    return "Recently";
  }

  const date = new Date(dateInput);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) {
    return "Just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function ThreadPreviewCardComponent({
  thread,
  onPress,
}: ThreadPreviewCardProps) {
  const colors = useColors();

  const timestamp = useMemo(() => {
    return formatRelativeTime(thread.created_at);
  }, [thread.created_at]);

  const handlePress = () => {
    if (onPress) {
      onPress(thread);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.5}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.metaRow}>
          {thread.categories && thread.categories.length > 0 && (
            <ThemedText style={[styles.category, { color: colors.tertiary }]}>
              {thread.categories[0].name}
            </ThemedText>
          )}

          <ThemedText style={[styles.timestamp, { color: colors.tertiary }]}>
            {timestamp}
          </ThemedText>
        </View>

        <ThemedText
          type="defaultSemiBold"
          style={styles.title}
          numberOfLines={2}
        >
          {thread.title}
        </ThemedText>

        {thread.comment ? (
          <ThemedText
            numberOfLines={3}
            style={[styles.preview, { color: colors.textSecondary }]}
          >
            {thread.comment}
          </ThemedText>
        ) : null}
      </View>

      <View
        style={[
          styles.divider,
          { backgroundColor: colors.tertiary },
        ]}
      />
    </TouchableOpacity>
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

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  timestamp: {
    fontSize: 13,
    fontWeight: "400",
  },

  category: {
    fontSize: 12,
    fontWeight: "400",
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 18,
    marginBottom: 6,
  },

  preview: {
    fontSize: 14,
    lineHeight: 20,
  },

  divider: {
    height: 1,
    opacity: 0.1,
  },
});

export const ThreadPreviewCard = memo(ThreadPreviewCardComponent);

