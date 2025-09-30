export interface Profile {
  id: number;
  user_id: string;
  first_name: string;
  last_name: string;
  birthday: Date; 
  sex: string;
  profile_photo: string;
  created_at: Date; 
  updated_at: Date; 
}