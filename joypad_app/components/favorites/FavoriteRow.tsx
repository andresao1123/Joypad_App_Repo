import { ThemedText } from "@/components/ThemedText";
import { getGameDetails } from "@/hooks/joypad_api/client/games";
import useColors from "@/hooks/useColors";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";

type FavoriteRowProps = {
  id: number | string;
  title: string;
  imageUrl?: string;
  onPress?: () => void;
};

export default function FavoriteRow({ id, title, imageUrl, onPress }: FavoriteRowProps) {
  const colors = useColors();
  const [platforms, setPlatforms] = useState<string>("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const d = await getGameDetails(String(id));
        const names = Array.isArray(d?.platforms) ? d.platforms.map((p: any) => p.platform?.name).filter(Boolean) : [];
        if (mounted) setPlatforms(names.join(", "));
      } catch {
        if (mounted) setPlatforms("");
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  return (
    <Pressable onPress={onPress} style={[styles.row, { borderColor: colors.borderColor }]}>
      <Image source={{ uri: imageUrl }} style={styles.thumb} />
      <View style={styles.right}>
        <ThemedText style={styles.title} numberOfLines={1}>{title}</ThemedText>
        <ThemedText style={[styles.platforms, { color: colors.text }]} numberOfLines={1}>
          {platforms || "—"}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    gap: 12,
    marginBottom: 12,
  },
  thumb: {
    width: 84,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#ddd",
  },
  right: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
  },
  title: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 2,
  },
  platforms: {
    fontSize: 13,
  },
});
