
export type User = {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
  verified: boolean;
  profile_completed: boolean;
  profile?: Profile | null;
};

export type Profile = {
  id: number;
  user_id: string;
  username: string;
  birthday?: string | null;
  phone?: string | null;
  profile_photo?: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileInput = {
  username: string;
  birthday: Date;
  sex: string;
  profile_photo: string;
  phone: string;
  updated_at: string;
  profile_completed: boolean;
}; 

// data when update, only allow modify field
export type UpdateProfile = 
Partial<ProfileInput>;


