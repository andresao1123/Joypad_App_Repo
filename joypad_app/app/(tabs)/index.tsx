import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import GameList from "@/components/home/GameList";
import useInfiniteGamesApi from "@/hooks/api/useGames";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";

export default function HomeScreen() {
  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    error,
  } = useInfiniteGamesApi();

  const colors = useColors();

  const flattenedGames: Game[] =
    data?.pages.flatMap((page) => page.results) ?? [];

  const handleGamePress = (game: Game) => {
    console.log("Game pressed:", game.name);
  };

  return (
    <SafeScreen>
      <ThemedText
        style={{
          fontSize: 28,
          fontWeight: "bold",
          textAlign: "center",
          marginTop: 20,
          marginBottom: 10,
        }}
        type="title"
      >
        Game Library
      </ThemedText>

      <GameList
        games={flattenedGames}
        isLoading={isLoading}
        onGamePress={handleGamePress}
        onEndReached={() => {
          if (hasNextPage) {
            fetchNextPage();
          }
        }}
        isFetchingMore={isFetchingNextPage}
      />

      {error && (
        <ThemedText
          style={{
            textAlign: "center",
            marginTop: 20,
            color: colors.error,
            fontSize: 16,
          }}
        >
          Failed to load games. Please try again.
        </ThemedText>
      )}
    </SafeScreen>
  );
}
