import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { StyleSheet, View } from "react-native";

export type GameEsrbBadgeProps = {
  name: string;
};

export default function GameEsrbBadge({ name }: GameEsrbBadgeProps) {
  const colors = useColors();

  if (!name) return null;

  return (
    <View
      style={[
        styles.container,
        { borderColor: colors.surfaceBorder, backgroundColor: colors.surface },
      ]}
    >
      <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
        Content Rating
      </ThemedText>
      <ThemedText
        type="defaultSemiBold"
        style={{ marginTop: 6, color: colors.primary }}
      >
        {name}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
  },
});

