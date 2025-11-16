import { Thread } from "./thread";
import { User } from "./user";

export interface Answer {
  id: number;
  answer_id: number | null;
  thread_id: number | null;
  creator_id: string; 
  comment: string;
  up_votes: number;
  down_votes: number;
  created_at: Date;
  updated_at: Date;
 
  parent?: Answer | null;
  replies?: Answer[] | null;
  thread?: Thread | null;
  user?: User | null;
  creator?: User | null;
}
