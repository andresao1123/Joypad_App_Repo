import { Wishlist } from "./wishlist";

export interface WishlistGame {
  id: number;
  wishlist_id: number;
  game_id: string;
  game_name: string;
  game_logo_url: string;
  stores_id: string;
  created_at: Date;
  wishlist?: Wishlist;
}