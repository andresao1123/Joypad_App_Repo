import { GameDetails, Platform } from "@/models/Game";

export type GalleryImageUrls = string[];

export interface GameQuickFactsData {
  released?: string;
  rating?: number;
  metacritic?: number;
  playtime?: number;
}

export interface GameEsrbData {
  name: string;
}

export interface GamePlatformItem {
  name: string;
  releasedAt?: string;
}

export interface GameStoreItem {
  name: string;
  gameUrl?: string;
}

export interface GameCommunityStatsData {
  ratingsCount?: number;
  screenshotsCount?: number;
  achievementsCount?: number;
  reviewsTextCount?: number;
}

export interface GameInfoListData {
  alternativeNames?: string[];
  added?: number;
  suggestionsCount?: number;
  updated?: string;
}

export type GameDetailsDerived = Pick<
  GameDetails,
  | "name"
  | "description"
  | "background_image"
  | "background_image_additional"
  | "website"
  | "reddit_url"
  | "tba"
> & { platforms?: Platform[] };

