// types/thread.ts
import { Category } from "./category";
import { User } from "./user";

export interface Thread {
  id: number;
  category_id: number;
  creator: string; 
  title: string;
  comment: string | null;
  created_at: Date;   
  updated_at: Date;


  category?: Category;
  user?: User;
}
