import { Profile, UpdateProfile } from "@/types/api/Profile";
import { authenticatedFetch } from "./auth";


// GET: the profile avatar
export async function GetMyProfileImg(filename: string){
   try{
    const response = await authenticatedFetch("/user/refresh-profile-picture", {
        method: "POST",
        body: {filename},
    });

    if (!response.success) {
      throw new Error(response.message || "Failed to get image URL");
    }

    //response image url
    return response.imageUrl; 
   }
   catch(error){
    console.error("Error fetching profile image: ", error);
    return null;
   }
}

//PUT: update the profile
export async function updateProfile(input: UpdateProfile) : Promise<Profile>{
    return authenticatedFetch("/updateProfile", {
        method: "PUT",
        body: input,
    });
}