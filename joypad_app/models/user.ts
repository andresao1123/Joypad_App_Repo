
import { Profile } from "./profile";
import { Settings } from "./settings";

export interface User {
  id: string;
  email: string;
  created_at: Date;
  updated_at: Date;
  verified: boolean;
  profile_completed: boolean;
  profile?: Profile; 
  settings?: Settings;
}