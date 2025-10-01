import { User } from "./user";

export interface GameRating {
  id: number;
  user_id: string;
  game_id: string;
  star_rate: number;
  comment: string;
  created_at: Date; 
  updated_at: Date;
  user: User;
}
