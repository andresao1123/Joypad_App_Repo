import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import GameList from "@/components/home/GameList";
import useInfiniteGamesApi from "@/hooks/api/useGames";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";

export default function ThreadsLandingScreen() {
  const colors = useColors();

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteGamesApi("-added");

  const games: Game[] = useMemo(() => {
    if (!data?.pages) {
      return [];
    }

    return data.pages.flatMap((page) => page.results);
  }, [data]);

  const handleLoadMore = () => {
    if (!hasNextPage) {
      return;
    }

    fetchNextPage();
  };

  const handleGamePress = (game: Game) => {
    router.push({
      pathname: "/(tabs)/threads/[gameId]",
      params: {
        gameId: String(game.id),
        gameName: game.name,
        gameImage: game.background_image ?? "",
      },
    });
  };

  return (
    <SafeScreen style={styles.screen}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Discover Discussions
        </ThemedText>

        <ThemedText
          style={[styles.subtitle, { color: colors.tertiary }]}
          numberOfLines={2}
        >
          Choose a game to browse community threads, share tips, and find
          teammates.
        </ThemedText>
      </View>

      <GameList
        games={games}
        isLoading={isLoading}
        viewMode="grid"
        onGamePress={handleGamePress}
        onEndReached={handleLoadMore}
        isFetchingMore={isFetchingNextPage}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 0,
    paddingTop: 0,
  },

  header: {
    marginBottom: 12,
    gap: 8,
    paddingHorizontal: 16,
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },

  title: {
    paddingHorizontal: 4,
    marginTop: 10,
  },
});

