import { UserContext } from "@/contexts/userContext";
import { Redirect } from "expo-router";
import { useContext } from "react";

export default function Index() {
  const { user, loading } = useContext(UserContext);

  if (loading) {
    return null;
  }

  if (user && user.verified) {
    return <Redirect href="/(tabs)" />;
  }

  if (user && !user.verified) {
    return <Redirect href="/auth/check-email" />;
  }

  return <Redirect href="/auth/login" />;
}
