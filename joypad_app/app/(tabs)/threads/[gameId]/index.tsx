import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import Chip from "@/components/ui/Chip";
import ThreadComposerSheet, {
  ThreadComposerPayload,
} from "../../../../components/threads/ThreadComposerSheet";
import { ThreadPreviewCard } from "@/components/threads/ThreadPreviewCard";
import { useToast } from "@/components/ui/Toast";
import {
  useCategoriesQuery,
  useCreateThreadMutation,
  useThreadsByCategoryQuery,
} from "@/hooks/api/useThreads";
import useColors from "@/hooks/useColors";
import { UserContext } from "@/contexts/userContext";
import { Thread } from "@/models/thread";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useMemo, useState } from "react";
import {
  Image,
  RefreshControl,
  StyleSheet,
  View,
  FlatList,
  ListRenderItemInfo,
  Pressable,
} from "react-native";

interface GameThreadParams {
  gameId: string;
  gameName?: string;
  gameImage?: string;
}

export default function GameThreadsScreen() {
  const { gameId, gameName, gameImage } = useLocalSearchParams<GameThreadParams>();
  const numericGameId = Number(gameId);
  const colors = useColors();
  const { user } = useContext(UserContext);
  const { show } = useToast();

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(undefined);
  const [isComposerVisible, setIsComposerVisible] = useState(false);

  const {
    data: categoriesData,
    isLoading: isLoadingCategories,
    refetch: refetchCategories,
  } = useCategoriesQuery();

  const categories = useMemo(() => {
    return categoriesData ?? [];
  }, [categoriesData]);

  useEffect(() => {
    if (selectedCategoryId) {
      return;
    }

    if (categories.length > 0) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  const {
    data: threadsData,
    isLoading: isLoadingThreads,
    refetch: refetchThreads,
    isRefetching: isRefetchingThreads,
  } = useThreadsByCategoryQuery(selectedCategoryId);

  const threads = threadsData ?? [];

  const createThreadMutation = useCreateThreadMutation({
    onSuccess: () => {
      show("Thread published", "success");
      setIsComposerVisible(false);
    },
    onError: (error) => {
      show(error.message || "Unable to publish thread", "error");
    },
  });

  const handleThreadPress = (thread: Thread) => {
    router.push({
      pathname: "/(tabs)/threads/[gameId]/thread/[threadId]",
      params: {
        gameId: String(numericGameId),
        threadId: String(thread.id),
        threadTitle: thread.title,
        gameName: gameName ?? "",
      },
    });
  };

  const handleComposerSubmit = async (payload: ThreadComposerPayload) => {
    if (!user?.id) {
      show("Please log in to create a thread", "error");
      return;
    }

    await createThreadMutation.mutateAsync({
      title: payload.title,
      content: payload.content,
      category: payload.category,
      userId: user.id,
    });

    await refetchThreads();
  };

  const handleRefresh = async () => {
    await Promise.all([refetchThreads(), refetchCategories()]);
  };

  const renderThread = ({ item }: ListRenderItemInfo<Thread>) => (
    <ThreadPreviewCard thread={item} onPress={handleThreadPress} />
  );

  const categoryChips = useMemo(() => {
    return categories.map((category) => (
      <Chip
        key={category.id}
        label={category.name}
        selected={category.id === selectedCategoryId}
        onToggle={() => setSelectedCategoryId(category.id)}
        style={styles.categoryChip}
      />
    ));
  }, [categories, selectedCategoryId]);

  const isRefreshing = isRefetchingThreads || createThreadMutation.isPending;

  return (
    <SafeScreen style={{ flex: 1 }} edges={["left", "right", "bottom"]}>
      <FlatList
        data={threads}
        keyExtractor={(thread) => thread.id.toString()}
        renderItem={renderThread}
        ListEmptyComponent={
          !isLoadingThreads ? (
            <View style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>No threads here yet</ThemedText>
              <ThemedText style={[styles.emptySubtitle, { color: colors.tertiary }]}>
                Be the first to start a conversation in this category.
              </ThemedText>
            </View>
          ) : null
        }
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.heroContainer}>
              {gameImage ? (
                <Image source={{ uri: gameImage }} style={styles.heroImage} />
              ) : null}
              <View
                style={[
                  styles.heroOverlay,
                  { backgroundColor: colors.background },
                ]}
              >
                <ThemedText type="title" style={styles.heroTitle}>
                  {gameName || "Selected game"}
                </ThemedText>
              </View>
            </View>

            <View style={styles.categoriesSection}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Categories
              </ThemedText>
              <View style={styles.categoriesWrap}>
                {isLoadingCategories && categories.length === 0 ? (
                  <ThemedText>Loading categories...</ThemedText>
                ) : categories.length === 0 ? (
                  <ThemedText style={{ color: colors.tertiary }}>
                    No categories yet. Create one by starting a thread.
                  </ThemedText>
                ) : (
                  categoryChips
                )}
              </View>
            </View>

            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Threads
            </ThemedText>
          </View>
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 100 },
        ]}
        ItemSeparatorComponent={null}
        scrollIndicatorInsets={{ right: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        onPress={() => setIsComposerVisible(true)}
        style={[
          styles.floatingButton,
          {
            backgroundColor: colors.primary,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Create new thread"
      >
        <Ionicons name="add" size={28} color={colors.onPrimary} />
      </Pressable>

      <ThreadComposerSheet
        visible={isComposerVisible}
        onClose={() => setIsComposerVisible(false)}
        categories={categories}
        defaultCategoryId={selectedCategoryId}
        onSubmit={handleComposerSubmit}
        isSubmitting={createThreadMutation.isPending}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
  },

  listHeader: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },

  heroContainer: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 14,
    minHeight: 140,
  },

  heroImage: {
    width: "100%",
    height: 140,
  },

  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  heroTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  categoriesSection: {
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  categoriesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  categoryChip: {
    marginRight: 0,
    marginBottom: 0,
  },

  listContent: {
    flexGrow: 1,
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 8,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  emptySubtitle: {
    textAlign: "center",
    fontSize: 14,
  },

  floatingButton: {
    position: "absolute",
    bottom: 90,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 5,
  },
});

