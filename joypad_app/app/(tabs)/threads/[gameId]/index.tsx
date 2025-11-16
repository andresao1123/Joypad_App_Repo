import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/Button";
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
import { router, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useMemo, useState } from "react";
import {
  Image,
  RefreshControl,
  StyleSheet,
  View,
  FlatList,
  ListRenderItemInfo,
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
    <SafeScreen>
      <View style={styles.container}>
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
            <ThemedText style={[styles.heroSubtitle, { color: colors.tertiary }]}>
              Choose a category to browse community discussions.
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
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Threads
            </ThemedText>
          }
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: 160 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.composerBar}>
          <Button
            title="New thread"
            onPress={() => setIsComposerVisible(true)}
            accessibilityLabel="Create new thread"
          />
        </View>
      </View>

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
    paddingHorizontal: 20,
  },
  heroContainer: {
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 20,
    minHeight: 160,
  },
  heroImage: {
    width: "100%",
    height: 160,
  },
  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
  },
  heroTitle: {
    fontSize: 24,
  },
  heroSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  categoriesSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  categoriesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  categoryChip: {
    marginRight: 8,
    marginBottom: 8,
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
    fontSize: 18,
    fontWeight: "600",
  },
  emptySubtitle: {
    textAlign: "center",
  },
  composerBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 20,
    paddingHorizontal: 20,
  },
});

