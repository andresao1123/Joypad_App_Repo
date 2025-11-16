
import { GameRating } from "@/models/game_rating";
import { authenticatedFetch } from "./auth";

const getUrl = `/ratings/get-game-ratings`;
const editUrl = `/ratings/edit-game-rating`;
const deleteUrl = `/ratings/delete-game-rating`; 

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

export async function createGameRating(params: {
  userId: string;
  gameId: number;
  rating: number;
  comment?: string;
}) {
  const res = await authenticatedFetch(`/ratings/submit-game-rating`, {
    method: "POST",
    returnRaw: true,
    headers: {
      "Content-Type": "application/json",  
    },
    body: JSON.stringify({
        userId: params.userId,
        gameId: params.gameId,
        rating: params.rating,
        comment: params.comment,
    }),
  });
  const data = await res.json();
  if (!data?.success) {
    throw new Error(data?.error || "Failed to create rating");
  }
  return data.data as GameRating;
}

export async function deleteGameRating( params: {
    ratingId: number;
    userId: string;
}){

    const payload = {
        userId: params.userId,
        ratingId: params.ratingId,
    }

    console.log("payload is: ", payload);
    const res = await authenticatedFetch(deleteUrl, {
        method: "DELETE",
        returnRaw: true,
        headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    const data = await res.json();
    if(data?.success){
        return data.data as GameRating[];
    }

    return [];
}
