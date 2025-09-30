import { WishlistGame } from "./wishlist_game";

export interface Wishlist {
  id: number;
  user_id: string;
  created_at: Date;
  updated_at: Date;
  games?: WishlistGame[];
}