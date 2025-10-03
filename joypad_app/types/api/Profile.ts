
export type Profile = {
  id: number;
  email: string;
  user_id: string;
  username: string;
  birthday: Date;
  sex: string;
  profile_photo: string;
};

export type ProfileInput = {
  username: string;
  birthday: Date;
  sex: string;
  profile_photo: string;
}; 

// data when update, only allow modify field
export type UpdateProfile = 
Partial<
Pick<Profile, "username">
>;


