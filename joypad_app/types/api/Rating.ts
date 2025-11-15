export type GameRating = {
  id: number;
  user_id: string;
  game_id: number | string;
  star_rate: number | null;
  comment: string | null;
  title?: string | null;
  created_at: string;
  updated_at: string;
  user?: {
    id: number | string;
    username: string;
    avatar_url?: string | null;
  };
};