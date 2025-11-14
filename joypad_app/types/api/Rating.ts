export type GameRating = {
  id: number;
  user_id: number;
  game_id: number;
  star_rate: number | null;
  comment: string | null;
  title?: string | null;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    username: string;
    avatar_url?: string | null;
  };
};