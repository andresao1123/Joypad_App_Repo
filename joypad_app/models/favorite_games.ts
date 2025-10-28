import { FavoriteGamesListGame } from "./favorite_games_list_games";

export interface FavoriteGames {
  id: number;
  user_id: string;
  created_at: Date;
  updated_at: Date;
  games?: FavoriteGamesListGame[];
}