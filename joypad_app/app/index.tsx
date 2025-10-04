import { UserContext } from "@/contexts/userContext";
import { Redirect } from "expo-router";
import { useContext } from "react";

export default function Index() {
  const { user, loading } = useContext(UserContext);

  if (loading) {
    return null;
  }

  console.log("User in Index:", user);

  if (user && user.verified) {
    return <Redirect href="/(tabs)" />;
  }

  if (user && !user.verified) {
    return <Redirect href="/auth/check-email" />;
  }

  if (user && !user.profile_completed) {
    return <Redirect href="/auth/personal-info" />;
  }

  return <Redirect href="/auth/personal-info" />;
}
