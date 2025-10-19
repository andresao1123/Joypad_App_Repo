import { GameDetails } from "@/models/Game";
import { authenticatedFetch } from "./auth";

export async function getGameDetails(
  gameId: number | string
): Promise<GameDetails> {
  const url = `/games/get_games_details`;

  try {
    const response = await authenticatedFetch(
      `${url}?gameId=${String(gameId)}`,
      {
        method: "GET",
        returnRaw: true,
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const responseData = await response.json();
    

    return responseData?.data || {};
  } catch (error) {
    console.log("[getGameDetails] Error:", error);
    throw error;
  }
}
