import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import { getGameDetails } from "@/hooks/joypad_api/client/games";
import useColors from "@/hooks/useColors";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function GameDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const colors = useColors();

  useEffect(() => {
    let isMounted = true;

    async function run() {
      try {
        setIsLoading(true);
        console.log("[GameDetails] Fetch start", { id });
        const response = await getGameDetails(id!);
        if (isMounted) {
          console.log(
            "[GameDetails] Raw status",
            response.status,
            response.statusText
          );
          const contentType = response.headers.get("content-type") || "";
          console.log("[GameDetails] content-type", contentType);
          const text = await response.text();
          console.log("[GameDetails] Raw body", text);
        }
      } catch (error) {
        if (isMounted) {
          console.log("[GameDetails] Fetch error", error);
          setErrorText("Failed to load game details");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (id) {
      console.log("[GameDetails] useEffect with id", id);
      run();
    } else {
      console.log("[GameDetails] Missing id param");
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <SafeScreen>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText>Loading…</ThemedText>
        </View>
      </SafeScreen>
    );
  }

  if (errorText) {
    return (
      <SafeScreen>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ThemedText>{errorText}</ThemedText>
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <View style={{ padding: 16 }}>
        <ThemedText>Check console for logged game details.</ThemedText>
      </View>
    </SafeScreen>
  );
}
