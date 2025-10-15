import { UserContext } from "@/contexts/userContext";
import { UpdateProfile } from "@/types/api/Profile";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { GetMyProfileImg, updateProfile } from "../joypad_api/client/profile";

export function useProfile(){
  const { user, setUser } = useContext(UserContext);

  //check if profile available or not
  const hasInit = useMemo(() => Boolean(user?.profile), [user?.profile]);

  const [loading, setLoading] = useState(!hasInit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
      (async () => {
        //validate filename 
        const filename = user?.profile?.profile_photo;
        if(!filename) {
          setImageUrl(null)
          return;
        }

        try{
          const resp = await GetMyProfileImg(filename);
          //server return only url without variable or object
          if (typeof resp === "string") {
            setImageUrl(resp);
            setLoading(false);
          } else {
            console.error("GetMyProfileImg fail:", resp);
            setImageUrl(null);
            setLoading(false);

          }
        }
        catch(error){
          console.error("Get profile image goes wrong: ", error);
          setImageUrl(null);
          setLoading(false);

        }
      })(); //this expression allow using await inside (async IIFE) -> function is declared amd use immediately | (async IIFE)
    }, [user?.profile?.profile_photo]);

  const refresh = useCallback(() => {
    const filename = user?.profile?.profile_photo;
    if (!filename) {
      setImageUrl(null);
      return user?.profile ?? null;
    }
    (async () => {
      try {
        const resp = await GetMyProfileImg(filename);
        setImageUrl(typeof resp === "string" ? resp : null);
        setLoading(false);
      } catch (err) {
        console.error("Get profile image error:", err);
        setImageUrl(null);
        setLoading(false);
      }
    })();
    return user?.profile ?? null;
  }, [user]);

  const save = useCallback(async (input: UpdateProfile) => {
    setSaving(true);
    setError(null);
    try {
      const data: any = await updateProfile(input);
      const patchProfile = data?.profile ?? data;

      if (user) {
        const nextUser: any = {
          ...user,
          ...(data.email ? { email: data.email } : null),
          ...(data.verified != null ? { verified: data.verified } : null),
          ...(data.profile_completed != null ? { profile_completed: data.profile_completed } : null),
          profile: {
            ...(user as any).profile,
            ...patchProfile,
          },
        };
        setUser(nextUser);
    }
    return patchProfile;
    } catch (e: any) {
      setError(e?.message ?? "Failed to update profile");
      throw e;
    } finally {
      setSaving(false);
    }
  }, [setUser, user]);

  return { loading, error, refresh, save, saving, imageUrl, user };
}