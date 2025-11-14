import { User } from "./user";

export interface Thread {
  id: number;
  creator_id: string; 
  title: string;
  comment: string | null;
  created_at: Date;   
  updated_at: Date;
  user?: User;
}
