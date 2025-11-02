import { addFavoriteGame, getFavoriteGames, removeFavoriteGame } from "@/hooks/joypad_api/client/favorite";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function useFavorites(userId?: string) {
  const qc = useQueryClient();

  const listQuery = useQuery({
    queryKey: ["favorites", userId],
    queryFn: () => getFavoriteGames(userId!),
    enabled: !!userId,
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: (gameId: string | number) => addFavoriteGame(userId!, gameId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favorites", userId] }),
  });

  const removeMutation = useMutation({
    mutationFn: (gameId: string | number) => removeFavoriteGame(userId!, gameId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favorites", userId] }),
  });

  return {
    favorites: listQuery.data ?? [],
    loading: listQuery.isLoading,
    error: listQuery.error as any,
    add: addMutation.mutateAsync,
    removing: removeMutation.isPending,
    addPending: addMutation.isPending,
    remove: removeMutation.mutateAsync,
    refetch: listQuery.refetch,
  };
}
