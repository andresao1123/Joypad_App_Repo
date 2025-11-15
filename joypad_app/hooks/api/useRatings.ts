import { editGameRating, getGameRatings } from "@/hooks/joypad_api/client/rating";
import { GameRating } from "@/types/api/Rating";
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
