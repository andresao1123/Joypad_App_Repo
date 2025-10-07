import { GamesResponse } from "@/models/Game";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";

const RAWG_KEY = process.env.EXPO_PUBLIC_RAWG_KEY;

const PAGE_SIZE = 20;

const fetchGamesPage = async (page: number) => {
  const response = await axios.get(
    `https://api.rawg.io/api/games?key=${RAWG_KEY}&page=${page}&page_size=${PAGE_SIZE}`
  );

  return (await response.data) as GamesResponse;
};

export default function useInfiniteGamesApi() {
  const query = useInfiniteQuery<GamesResponse>({
    queryKey: ["games", "infinite"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchGamesPage(pageParam as number),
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
