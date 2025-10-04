import { UserContext } from "@/contexts/userContext";
import { Profile, UpdateProfile } from "@/types/api/Profile";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { GetMyProfile, updateProfile } from "../joypad_api/client/profile";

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

    const profileImgUrl =
      typeof profile?.profile_photo === "string" &&
      profile?.profile_photo.trim() !== "" &&
      profile?.profile_photo !== "null" &&
      profile?.profile_photo !== "undefined"
        ? profile?.profile_photo
        : undefined;
  

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await GetMyProfile();
      setProfile(data);
      if (user) {
        const next: any = { ...user, profile: data };
        setUser(next);
      }
    } catch (e: any) {
      setError(e?.message ?? "Failed to load profile");
    } finally {
      setLoading(false);
    }
    //
  }, [setUser, user]);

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

  useEffect(() => {
    if (!init) {
      refresh();      
    }
  }, [init, refresh]);

  return { profile, loading, error, refresh, save, saving };
}