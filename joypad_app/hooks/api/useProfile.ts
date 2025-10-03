import { Profile, UpdateProfile } from "@/types/api/Profile";
import { useCallback, useEffect, useState } from "react";
import { GetMyProfile, updateProfile } from "../joypad_api/client/profile";

export function useProfile() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
    setLoading(true);
    setError(null)
    
    //get the data
    try{
        const data = await GetMyProfile();
        setProfile(data);
    }
    catch(error: any){
        setError(error?.message ?? "Failed to load profile")
    }
    finally{
        setLoading(false);
    }
    }, [])

    const save = useCallback(async (input: UpdateProfile) => {
    setSaving(true);
    setError(null);
    try {
      const data = await updateProfile(input);
      setProfile(data);
      return data;
    } catch (e: any) {
      setError(e?.message ?? "Failed to update profile");
      throw e;
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    //after all, call refresh to get new data
  }, [refresh]);

  return {profile, loading, error, refresh, save, saving};
}