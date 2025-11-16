import SafeScreen from "@/components/SafeScreen";
import GameList from "@/components/home/GameList";
import { ThemedText } from "@/components/ThemedText";
import useInfiniteGamesApi from "@/hooks/api/useGames";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, View } from "react-native";

export default function ThreadsLandingScreen() {
  const colors = useColors();

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
    isRefetching,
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
    <SafeScreen>
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 16,
          gap: 4,
        }}
      >
        <ThemedText
          type="title"
          style={{
            fontSize: 28,
          }}
        >
          Threads
        </ThemedText>
        <ThemedText
          style={{
            color: colors.tertiary,
          }}
        >
          Choose a game to explore community discussions.
        </ThemedText>
      </View>

      <GameList
        games={games}
        isLoading={isLoading || isRefetching}
        viewMode="grid"
        onGamePress={handleGamePress}
        onEndReached={handleLoadMore}
        isFetchingMore={isFetchingNextPage}
      />

      {!isLoading && games.length === 0 ? (
        <Pressable
          onPress={() => refetch()}
          style={{
            marginTop: 12,
            alignSelf: "center",
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.tertiary,
          }}
          accessibilityRole="button"
          accessibilityLabel="Retry loading games"
        >
          <ThemedText>Tap to retry</ThemedText>
        </Pressable>
      ) : null}
    </SafeScreen>
  );
}

