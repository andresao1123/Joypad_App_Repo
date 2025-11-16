import {
  createGameRating,
  deleteGameRating,
  editGameRating,
  getGameRatings,
} from "@/hooks/joypad_api/client/rating";
import { GameRating } from "@/models/game_rating";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGameRatings(gameId?: number) {
  const query = useQuery({
    queryKey: ["game-ratings", gameId],
    queryFn: () => getGameRatings(gameId!),
    enabled: typeof gameId === "number" && Number.isFinite(gameId),
    staleTime: 30_000,
  });

  return {
    ratings: (query.data ?? []) as GameRating[],
    loading: query.isLoading,
    error: query.error as any,
    refetch: query.refetch,
  };
}

export function useEditRating(gameId?: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: editGameRating,
    onSuccess: () => {
      if (typeof gameId === "number" && Number.isFinite(gameId)) {
        queryClient.invalidateQueries({
          queryKey: ["game-ratings", gameId],
        });
      }
    },
  });

  return mutation;
}

export function useCreateRating(gameId?: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    GameRating,
    Error,
    {
      userId: string;
      gameId: number;
      rating: number;
      comment?: string;
    }
  >({
    mutationFn: createGameRating,
    onSuccess: (newRating) => {
      if (typeof gameId === "number") {
        queryClient.setQueryData(
          ["game-ratings", gameId],
          (old: GameRating[] | undefined) => {
            if (!old) return [newRating];
            return [newRating, ...old];
          }
        );
      }
    },
  });

  return mutation;
}

export function useDeleteRating(gameId?: number){
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteGameRating,
    onSuccess: () => {
      if(typeof gameId === "number" && Number.isFinite(gameId)){
        queryClient.invalidateQueries({
          queryKey: ["game-ratings", gameId],
        });
      }
    },
  });
}