import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { StyleSheet, View } from "react-native";

export type GameCommunityStatsProps = {
  ratingsCount?: number;
  screenshotsCount?: number;
  achievementsCount?: number;
  reviewsTextCount?: number;
};

export default function GameCommunityStats({
  ratingsCount,
  screenshotsCount,
  achievementsCount,
  reviewsTextCount,
}: GameCommunityStatsProps) {
  const colors = useColors();

  const cards: Array<{ label: string; value: string | number } | null> = [
    typeof ratingsCount === "number" && ratingsCount > 0
      ? { label: "Ratings", value: ratingsCount.toLocaleString() }
      : null,
    typeof screenshotsCount === "number" && screenshotsCount > 0
      ? { label: "Screenshots", value: screenshotsCount }
      : null,
    typeof achievementsCount === "number" && achievementsCount > 0
      ? { label: "Achievements", value: achievementsCount }
      : null,
    typeof reviewsTextCount === "number" && Number(reviewsTextCount) > 0
      ? { label: "Reviews", value: String(reviewsTextCount) }
      : null,
  ].filter(Boolean) as Array<{ label: string; value: string | number }>;

  if (cards.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Community & Content
      </ThemedText>

      <View style={styles.statsGrid}>
        {cards.map((card, index) => (
          <View
            key={`${card.label}-${index}`}
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
              },
            ]}
          >
            <ThemedText
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: colors.primary,
              }}
            >
              {card.value}
            </ThemedText>
            <ThemedText
              style={{ fontSize: 12, color: colors.textMuted, marginTop: 4 }}
            >
              {card.label}
            </ThemedText>
          </View>
        ))}
      </View>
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "48%",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
});

