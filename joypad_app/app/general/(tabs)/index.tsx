import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import GameList from "@/components/home/GameList";
import useGamesApi from "@/hooks/api/useGames";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { Game, GamesResponse } from "@/models/Game";
import { useEffect, useState } from "react";

export default function HomeScreen() {
  const [games, setGames] = useState<GamesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authenticatedFetch("/games/get_games")
      .then((res) => {
        setGames(res.data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const colors = useColors();

  const handleGamePress = (game: Game) => {
    console.log("Game pressed:", game.name);
    // TODO: Navigate to game details screen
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
        games={games?.results || []}
        isLoading={loading}
        onGamePress={handleGamePress}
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
