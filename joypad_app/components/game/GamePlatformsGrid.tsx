import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { Platform } from "@/models/Game";
import { StyleSheet, View } from "react-native";

export type GamePlatformsGridProps = {
  platforms: Platform[];
};

export default function GamePlatformsGrid({
  platforms,
}: GamePlatformsGridProps) {
  const colors = useColors();

  if (!platforms || platforms.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Platforms
      </ThemedText>
      <View style={styles.platformsGrid}>
        {platforms.map((platformItem, index) => (
          <View
            key={`${platformItem.platform.id}-${index}`}
            style={[
              styles.platformChip,
              {
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
              },
            ]}
          >
            <ThemedText style={{ fontSize: 14 }}>
              {platformItem.platform.name}
            </ThemedText>

            {platformItem.released_at ? (
              <ThemedText
                style={{ fontSize: 11, color: colors.textMuted, marginTop: 4 }}
              >
                {new Date(platformItem.released_at).toLocaleDateString(
                  "en-US",
                  {
                    month: "short",
                    year: "numeric",
                  }
                )}
              </ThemedText>
            ) : null}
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
  platformsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  platformChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    width: "48%",
  },
});

