import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import GameList from "@/components/home/GameList";
import useGamesApi from "@/hooks/api/useGames";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { useEffect } from "react";

export default function HomeScreen() {
  const { data, isLoading, error } = useGamesApi();
  const colors = useColors();

  useEffect(() => {
    authenticatedFetch("/test/protected").then((response) =>{
      console.log(response)
    });
  }, []);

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
        games={data?.results || []}
        isLoading={isLoading}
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
