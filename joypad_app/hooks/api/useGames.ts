import { GamesResponse } from "@/models/Game";
import { RawgFilters, RawgOrdering } from "@/types/api/Games";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";

const RAWG_KEY = process.env.EXPO_PUBLIC_RAWG_KEY;

const PAGE_SIZE = 20;

const fetchGamesPage = async (
  page: number,
  ordering?: RawgOrdering,
  filters?: RawgFilters
) => {
  const params: string[] = [];
  if (ordering) params.push(`ordering=${encodeURIComponent(ordering)}`);
  if (filters?.platformIds?.length)
    params.push(`platforms=${filters.platformIds.join(",")}`);
  if (filters?.genreSlugs?.length)
    params.push(`genres=${filters.genreSlugs.join(",")}`);
  if (filters?.metacriticRange)
    params.push(`metacritic=${encodeURIComponent(filters.metacriticRange)}`);
  if (filters?.storeIds?.length)
    params.push(`stores=${filters.storeIds.join(",")}`);
  if (filters?.tagSlugs?.length)
    params.push(`tags=${filters.tagSlugs.join(",")}`);
  if (filters?.datesRange)
    params.push(`dates=${encodeURIComponent(filters.datesRange)}`);

  const response = await axios.get(
    `https://api.rawg.io/api/games?key=${RAWG_KEY}&page=${page}&page_size=${PAGE_SIZE}` +
      (params.length ? `&${params.join("&")}` : "")
  );

  return (await response.data) as GamesResponse;
};

export default function useInfiniteGamesApi(
  ordering?: RawgOrdering,
  filters?: RawgFilters
) {
  const query = useInfiniteQuery<GamesResponse>({
    queryKey: ["games", "infinite", { ordering, filters }],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchGamesPage(pageParam as number, ordering, filters),
    getNextPageParam: (lastPage, allPages) => {
      const hasNextPage = Boolean(lastPage.next);

      if (!hasNextPage) {
        return undefined;
      }

      return allPages.length + 1;
    },
  });

  return query;
}
