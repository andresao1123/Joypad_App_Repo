import SafeScreen from "@/components/SafeScreen";
import GameList from "@/components/home/GameList";
import useInfiniteGamesApi from "@/hooks/api/useGames";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { router } from "expo-router";
import { useMemo } from "react";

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
    <SafeScreen>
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

