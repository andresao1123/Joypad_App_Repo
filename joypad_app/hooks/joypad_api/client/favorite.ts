import { FavoriteListGame } from "@/models/favorite_games_list_games";
import { authenticatedFetch } from "./auth";

const getBaseURL = `/games/get_favorite_games`;
const addBaseUrl = `/games/add-favorite_game`;
const removeBaseUrl = `/games/remove-favorite_game`;

export async function getFavoriteGames(userId: string | number): Promise<FavoriteListGame[]> {
  const url = `${getBaseURL}?userId=${userId}`;
  const res = await authenticatedFetch(url, { method: "GET", returnRaw: true });
  const data = await res.json();
  if (data?.success) return data.data as FavoriteListGame[];
  return [];
}

export async function addFavoriteGame(userId: string | number, gameId: string | number) {
  const res = await authenticatedFetch(addBaseUrl, {
    method: "POST",
    body: { userId, gameId: Number(gameId) },
    returnRaw: true,
  });
  const data = await res.json();
  if (!data?.success) {
    throw new Error(data?.message || "Failed to add favorite");
  }
  return data.data as FavoriteListGame;
}

export async function removeFavoriteGame(userId: string | number, gameId: string | number) {
  const res = await authenticatedFetch(removeBaseUrl, {
    method: "POST",
    body: { userId, gameId: Number(gameId) },
    returnRaw: true,
  });
  const data = await res.json();
  if (!data?.success) {
    throw new Error(data?.message || "Failed to remove favorite");
  }
  return true;
}
