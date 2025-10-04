import { UserContext } from "@/contexts/userContext";
import { Profile, UpdateProfile } from "@/types/api/Profile";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { GetMyProfileImg, updateProfile } from "../joypad_api/client/profile";

export function useProfile(){
  const { user, setUser } = useContext(UserContext);

  //get the user if there are available -> no need to call API
  const init = useMemo<Profile | null>(() => {
    return (user as any)?.profile ?? null;
  }, [user]);

  const [profile, setProfile] = useState<Profile | null>(init);
  const [loading, setLoading] = useState(!init);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
      (async () => {
        //validate filename 
        const filename = profile?.profile_photo;
        if(!filename) {
          setImageUrl(null)
          return;
        }

        try{
          const resp = await GetMyProfileImg(filename);
          //server return only url without variable or object
          if (typeof resp === "string") {
            setImageUrl(resp);
          } else {
            console.error("GetMyProfileImg fail:", resp);
            setImageUrl(null);
          }
        }
        catch(error){
          console.error("Get profile image goes wrong: ", error);
          setImageUrl(null);
        }
      })(); //this expression allow using await inside (async IIFE) -> function is declared amd use immediately | (async IIFE)
    }, [profile?.profile_photo]);

  const refresh = useCallback(() => {
    setProfile((user as any)?.profile ?? null);
  }, [user]);

  const save = useCallback(async (input: UpdateProfile) => {
    setSaving(true);
    setError(null);
    try {
      const data = await updateProfile(input);
      setProfile(data);
      if (user) {
        const next: any = { ...user, profile: data };
         setUser(next);
      }
      return data;
    } catch (e: any) {
      setError(e?.message ?? "Failed to update profile");
      throw e;
    } finally {
      setSaving(false);
    }
  }, [setUser, user]);
  return { profile, loading, error, refresh, save, saving, imageUrl };
}