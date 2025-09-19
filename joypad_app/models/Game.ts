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
