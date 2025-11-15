import { GameRating } from "@/types/api/Rating";
import { authenticatedFetch } from "./auth";

const getUrl = `/ratings/get-game-ratings`;
const editUrl = `/ratings/edit-game-rating`;

export async function getGameRatings(
  gameId: string | number
): Promise<GameRating[]> {
  try {
    const res = await authenticatedFetch(
      `${getUrl}?gameId=${String(gameId)}`,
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

export async function editGameRating(params: {
  ratingId: number;
  userId:  string;
  rating?: number;
  comment?: string;
}) {
  const res = await authenticatedFetch(editUrl, {
    method: "PUT",
    returnRaw: true,
    headers: {
      "Content-Type": "application/json",  
    },
    body: JSON.stringify({
        ratingId: params.ratingId,             
        userId: params.userId,          
        rating: params.rating,        
        comment: params.comment,
    }),
  });
  console.log(res);

  const data = await res.json();
  if (!data?.success) {
    throw new Error(data?.error || "Failed to edit rating");
  }

  return data.data as GameRating;
}