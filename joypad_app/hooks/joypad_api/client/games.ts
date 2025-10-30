import { GameDetails, GamesResponse } from "@/models/Game";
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

interface SearchGamesInput {
  query: string;
  ordering?: string;
  filters?: Record<string, string | string[]>;
}

export async function searchGames(
  input: SearchGamesInput
): Promise<GamesResponse> {
  const url = "/games/search";

  try {
    const response = await authenticatedFetch(url, {
      method: "POST",
      returnRaw: true,
      body: {
        query: input.query,
        ordering: input.ordering ?? "-rating",
        filters: input.filters,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const responseData = await response.json();

    if (responseData?.data) {
      return responseData.data as GamesResponse;
    }

    return {
      count: 0,
      next: "",
      previous: "",
      results: [],
    };
  } catch (error) {
    console.log("[searchGames] Error:", error);
    throw error;
  }
}
