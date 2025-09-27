import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { GamesResponse } from "../../models/game";

const RAWG_KEY = process.env.EXPO_PUBLIC_RAWG_KEY;

const getGames = async () => {
  const response = await axios.get(
    `https://api.rawg.io/api/games?key=${RAWG_KEY}`
  );

  return await response.data;
};

export default function useGamesApi() {
  const { data, isLoading, error } = useQuery<GamesResponse>({
    queryKey: ["games"],
    queryFn: () => getGames(),
  });

  return { data, isLoading, error };
}
