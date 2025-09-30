// types/thread.ts
import { Category } from "./category";
import { User } from "./user";

export interface Thread {
  id: number;
  category_id: number;
  creator: string; // puede ser user_id o un objeto User si el back incluye la relación
  title: string;
  comment: string | null;
  created_at: Date;   // aquí ya trabajas con Date
  updated_at: Date;

  // Relaciones opcionales si tu API hace include
  category?: Category;
  user?: User;
}
