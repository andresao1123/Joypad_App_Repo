import { User } from "./user";

export interface Profile {
  id: number;
  user_id: string;
  phone: string;
  username: string;
  birthday: Date;
  sex: string;
  profile_photo: string;
  created_at: Date;
  updated_at: Date;
  user: User;
}
