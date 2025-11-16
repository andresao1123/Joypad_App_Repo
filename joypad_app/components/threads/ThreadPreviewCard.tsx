import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { Thread } from "@/models/thread";
import { Ionicons } from "@expo/vector-icons";
import { memo, useMemo } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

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

  return `${diffDays}d ago`;
}

function ThreadPreviewCardComponent({
  thread,
  onPress,
}: ThreadPreviewCardProps) {
  const colors = useColors();

  const subtitle = useMemo(() => {
    const firstCategory = thread.categories?.[0]?.name;
    const timestamp = formatRelativeTime(thread.created_at);

    if (firstCategory) {
      return `${firstCategory} • ${timestamp}`;
    }

    return timestamp;
  }, [thread.categories, thread.created_at]);

  const handlePress = () => {
    if (onPress) {
      onPress(thread);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.85}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.background,
          borderColor: colors.tertiary,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleColumn}>
          <ThemedText type="subtitle" style={styles.title}>
            {thread.title}
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tertiary }]}>
            {subtitle}
          </ThemedText>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.tertiary} />
      </View>

      {thread.comment ? (
        <ThemedText numberOfLines={3} style={styles.preview}>
          {thread.comment}
        </ThemedText>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  titleColumn: {
    flex: 1,
    paddingRight: 12,
    gap: 4,
  },
  title: {
    fontSize: 18,
  },
  subtitle: {
    fontSize: 14,
  },
  preview: {
    fontSize: 15,
    lineHeight: 20,
    opacity: 0.85,
  },
});

export const ThreadPreviewCard = memo(ThreadPreviewCardComponent);

