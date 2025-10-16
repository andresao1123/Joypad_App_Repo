import { authenticatedFetch } from "./auth";

export async function getGameDetails(gameId: number | string) {
  const url = `/games/get_games_details`;
  console.log("[getGameDetails] Request:", url, { gameId });

  try {
    const response = await authenticatedFetch(url, {
      method: "GET",
      body: { gameId: String(gameId) },
      returnRaw: true,
    });

    return response as Response;
  } catch (error) {
    console.log("[getGameDetails] Error:", error);
    throw error;
  }
}
