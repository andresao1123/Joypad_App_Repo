import { authenticatedFetch } from "./auth";

export async function getGameDetails(gameId: number | string) {
  const url = `/games/get_games_details?gameId=${gameId}`;
  console.log("[getGameDetails] Request:", url);

  try {
    const response = await authenticatedFetch(url, {
      method: "GET",
      returnRaw: true,
    });

    console.log("[getGameDetails] Raw Response:", {
      ok: (response as Response).ok,
      status: (response as Response).status,
      statusText: (response as Response).statusText,
      url: (response as Response).url,
      redirected: (response as Response).redirected,
      type: (response as Response).type,
    });
    return response as Response;
  } catch (error) {
    console.log("[getGameDetails] Error:", error);
    throw error;
  }
}
