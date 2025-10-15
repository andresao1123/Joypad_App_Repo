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
    
    /*
        server BE using multer
        so that we can use multer

        on this request, normally use JSON, but this one we use HTTP multipart/form-data
        this allow combine multiple parts in 1 request, each part have a specific header (attribute, MIME type) and payload.
        Server will separate each part.

        FormData on react native allow to create a form and append each field, file (in byte)

        ** Dont set the Content Type to avoid mismatch, lets the runtime automatic add boundary

        * Boundary is split chain (chuỗi phân tách) - [similar with tag] - allow server to indicate where is the end of a field
    */

    // -> using FormData to send all information including avatar image file
    const form = new FormData();
    form.append("user_id", String((input as any).user_id));

    if ((input as any).username) form.append("username", String((input as any).username));
    const dob = normalizeBirthday((input as any).birthday ?? null);
    if(dob) form.append("birthday", dob);

    if ((input as any).phone) form.append("phone", String((input as any).phone));

    const file = (input as any).profile_picture as
    | { uri: string; name?: string; type?: string }
    | undefined;

    if (file?.uri) {
        form.append(
            "profile_picture",
            {
            uri: file.uri,
            name: file.name ?? `avatar_${(input as any).user_id}_${Date.now()}.jpg`,
            type: file.type ?? "image/jpeg",
            } as any
        );
    }

    const res = await authenticatedFetch("/user/update-profile", {
    method: "PUT",
    body: form,
    });

    // Map back to Profile
    const data = (typeof res?.json === "function") ? await res.json() : res;
    if (!data?.success) {
        throw new Error(data?.message || "Update profile failed");
    }
    return data.user as Profile;
}

// normalize the birthday
function normalizeBirthday(birthday?: string | Date | null): string | undefined{
    if(!birthday) return undefined;

    if(typeof birthday === "string") return birthday //if the birthday is normal format
    const YYYY = birthday.getFullYear();
    const MM = String(birthday.getMonth() + 1).padStart(2, "0");
    const DD = String(birthday.getDate()).padStart(2, "0");

    return `${YYYY}-${MM}-${DD}`;
}