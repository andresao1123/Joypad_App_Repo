import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { GameQuickFactsData } from "@/types/ui/GameDetails";
import { StyleSheet, View } from "react-native";

export type GameQuickFactsProps = {
  data: GameQuickFactsData;
};

export default function GameQuickFacts({ data }: GameQuickFactsProps) {
  const colors = useColors();

  const items: Array<{ label: string; value: string; highlight?: boolean }> =
    [];

  if (data.released) {
    items.push({
      label: "Released",
      value: new Date(data.released).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    });
  }

  if (typeof data.rating === "number" && data.rating > 0) {
    items.push({
      label: "Rating",
      value: `${data.rating.toFixed(1)}/5`,
      highlight: true,
    });
  }

  if (typeof data.metacritic === "number") {
    items.push({
      label: "Metacritic",
      value: String(data.metacritic),
      highlight: true,
    });
  }

  if (typeof data.playtime === "number" && data.playtime > 0) {
    items.push({ label: "Avg. Playtime", value: `${data.playtime}h` });
  }

  if (items.length === 0) return null;

  return (
    <View style={styles.infoRow}>
      {items.map((item, index) => (
        <View key={index} style={styles.infoItem}>
          <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
            {item.label}
          </ThemedText>

          <ThemedText
            type="defaultSemiBold"
            style={{
              marginTop: 4,
              color: item.highlight ? colors.primary : colors.text,
            }}
          >
            {item.value}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  infoItem: {
    flex: 1,
  },
});

