import { FavoriteGames } from "./favorite_games";

export interface FavoriteGamesListGame {
  id: number;
  favorite_games_list_id: number;
  game_id: string;
  game_name: string;
  game_logo_url: string;
  created_at: Date;
  favorite_games?: FavoriteGames;
}