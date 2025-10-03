import { Profile, UpdateProfile } from "@/types/api/Profile";
import { authenticatedFetch } from "./auth";


// GET: the profile
export async function GetMyProfile(): Promise<Profile> {
    return authenticatedFetch("/profile/me");
}

//PUT: update the profile
export async function updateProfile(input: UpdateProfile) : Promise<Profile>{
    return authenticatedFetch("/updateProfile", {
        method: "PUT",
        body: input,
    });
}