import { Store } from "./store";

export interface ESRBRating {
  id: number;
  slug: string;
  name: string;
}

export interface PlatformRequirements {
  minimum?: string;
  recommended?: string;
}

export interface Platform {
  platform: {
    id: number;
    slug: string;
    name: string;
  };
  released_at?: string;
  requirements?: PlatformRequirements;
}

export interface Game {
  id: number;
  slug: string;
  name: string;
  released: string;
  tba: boolean;
  background_image: string;
  rating: number;
  rating_top: number;
  ratings: Record<string, any>;
  ratings_count: number;
  reviews_text_count: string;
  added: number;
  added_by_status: Record<string, any>;
  metacritic: number;
  playtime: number;
  suggestions_count: number;
  updated: string;
  esrb_rating: ESRBRating;
  platforms: Platform[];
}

export interface GamesResponse {
  count: number;
  next: string;
  previous: string;
  results: Game[];
}

export interface StoreResponse{
  count: number;
  next: string;
  previous: string;
  results: GameStore[];
}

export interface GameStore{
  id: number;
  name: string;
  slug: string;
  domain: string;
  games_count: number;
  image_background: string;
}

export interface GameStoreLinks{
  count: number;
  next: string;
  previous: string;
  results: GameStoreLink[];
}

export interface GameStoreLink{
  id: number;
  game_id: number;
  store_id: number;
  url: string;
}

export interface GameDetails {
  id: number;
  slug: string;
  name: string;
  name_original: string;
  description: string;
  metacritic?: number;
  metacritic_platforms?: Array<GamePlatformMetacritic>;
  released: string; 
  tba: boolean;
  updated: string; 
  background_image?: string;
  background_image_additional?: string;
  website: string;
  rating: number;
  rating_top?: number;
  added?: number;
  playtime?: number; 
  screenshots_count?: number;
  movies_count?: number;
  creators_count?: number;
  achievements_count?: number;
  parent_achievements_count?: string;
  reddit_url?: string;
  reddit_name?: string;
  reddit_description?: string;
  reddit_logo?: string;
  reddit_count?: number;
  twitch_count?: string;
  youtube_count?: string;
  reviews_text_count?: string;
  ratings_count?: number;
  suggestions_count?: number;
  alternative_names?: string[];
  metacritic_url?: string;
  parents_count?: number;
  additions_count?: number;
  game_series_count?: number;
  platforms?: Platform[];
  esrb_rating?: ESRBRating;
  game_stores?: Store[];
}


export interface GamePlatformMetacritic {
  metascore: number;
  url?: string;
}
