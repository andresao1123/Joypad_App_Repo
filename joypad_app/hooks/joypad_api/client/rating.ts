import { GameRating } from "@/types/api/Rating";
import { authenticatedFetch } from "./auth";
const baseUrl = `/ratings/get-game-ratings`;

export async function getGameRatings(
  gameId: string | number
): Promise<GameRating[]> {
  const url = `${baseUrl}?gameId=${String(gameId)}`;

  try {
    const res = await authenticatedFetch(
      `${baseUrl}?gameId=${String(gameId)}`,
      {
        method: "GET",
        returnRaw: true,
      }
    );

    const data = await res.json();

    if (data?.success) {
      return data.data as GameRating[];
    }

    console.log("[getGameRatings] Unexpected response:", data);
    return [];
  } catch (error) {
    console.log("[getGameRatings] Error:", error);
    throw error;
  }
}