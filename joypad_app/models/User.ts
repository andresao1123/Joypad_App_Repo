import { Profile } from "./profile";

export interface User {
  id: string;
  username: string;
  email: string;
  created_at: Date;
  updated_at: Date;
  verified: boolean;
  profile_completed: boolean;
  profile?: Profile; 
}