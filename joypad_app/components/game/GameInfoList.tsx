import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { StyleSheet, View } from "react-native";

export type GameInfoListProps = {
  alternativeNames?: string[];
  added?: number;
  suggestionsCount?: number;
  updated?: string;
};

export default function GameInfoList({
  alternativeNames,
  added,
  suggestionsCount,
  updated,
}: GameInfoListProps) {
  const colors = useColors();

  const infoItems: Array<{ label: string; value: string } | null> = [
    alternativeNames && alternativeNames.length > 0
      ? { label: "Also Known As", value: alternativeNames.join(", ") }
      : null,
    typeof added === "number" && added > 0
      ? { label: "Added to Library", value: `${added.toLocaleString()} times` }
      : null,
    typeof suggestionsCount === "number" && suggestionsCount > 0
      ? {
          label: "Suggestions",
          value: `${suggestionsCount.toLocaleString()} suggestions`,
        }
      : null,
    updated
      ? {
          label: "Last Updated",
          value: new Date(updated).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
        }
      : null,
  ].filter(Boolean) as Array<{ label: string; value: string }>;

  if (infoItems.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Game Info
      </ThemedText>
      {infoItems.map((item, index) => (
        <View key={`${item.label}-${index}`} style={styles.metadataItem}>
          <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
            {item.label}
          </ThemedText>
          <ThemedText style={{ marginTop: 4, color: colors.textSecondary }}>
            {item.value}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  metadataItem: {
    marginBottom: 12,
  },
});

