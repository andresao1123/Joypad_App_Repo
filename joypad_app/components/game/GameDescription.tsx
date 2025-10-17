import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { Dimensions, StyleSheet, View } from "react-native";
import RenderHTML from "react-native-render-html";

const { width: screenWidth } = Dimensions.get("window");

export type GameDescriptionProps = {
  html?: string;
};

export default function GameDescription({ html }: GameDescriptionProps) {
  const colors = useColors();

  if (!html) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        About
      </ThemedText>
      <RenderHTML
        contentWidth={screenWidth - 32}
        source={{ html }}
        tagsStyles={{
          body: {
            color: colors.textSecondary,
            lineHeight: 24,
            fontSize: 16,
          },
          p: {
            color: colors.textSecondary,
            lineHeight: 24,
            fontSize: 16,
            marginBottom: 8,
          },
          strong: {
            fontWeight: "bold",
            color: colors.text,
          },
          em: {
            fontStyle: "italic",
          },
          h1: {
            fontSize: 24,
            fontWeight: "bold",
            color: colors.text,
            marginVertical: 12,
          },
          h2: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            marginVertical: 10,
          },
          h3: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors.text,
            marginVertical: 8,
          },
          a: {
            color: colors.primary,
          },
          ul: {
            marginBottom: 8,
          },
          li: {
            lineHeight: 24,
            color: colors.textSecondary,
            marginBottom: 4,
          },
          br: {
            lineHeight: 12,
          },
        }}
      />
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
});

