import { GamesResponse } from "@/models/Game";
import { useQuery } from "@tanstack/react-query";
import { searchGames } from "./client/games";

interface UseGameSearchInput {
  query: string;
  ordering?: string;
  filters?: Record<string, string | string[]>;
  enabled?: boolean;
}

export default function useGameSearch(
  input: UseGameSearchInput
) {
  const normalizedQuery = input.query.trim();
  let isQueryEnabled = normalizedQuery.length > 0;

  if (typeof input.enabled === "boolean") {
    isQueryEnabled = input.enabled;
  }

  return useQuery<GamesResponse>({
    queryKey: [
      "games",
      "search",
      {
        query: normalizedQuery,
        ordering: input.ordering,
        filters: input.filters,
      },
    ],
    enabled: isQueryEnabled && normalizedQuery.length > 0,
    queryFn: () =>
      searchGames({
        query: normalizedQuery,
        ordering: input.ordering,
        filters: input.filters,
      }),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

