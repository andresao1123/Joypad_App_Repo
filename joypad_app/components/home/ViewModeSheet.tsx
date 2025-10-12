import { ThemedText } from "@/components/ThemedText";
import BottomSheet from "@/components/ui/BottomSheet";
import useColors from "@/hooks/useColors";
import { GameListView } from "@/types/ui/GameList";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ViewModeSheetProps {
  visible: boolean;
  onClose: () => void;
  selected: GameListView;
  onSelect: (value: GameListView) => void;
}

type ModeOption = {
  key: GameListView;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const OPTIONS: ModeOption[] = [
  { key: "list", label: "List", icon: "list" },
  { key: "grid", label: "Grid (3/row)", icon: "grid" },
  { key: "immersive", label: "Immersive", icon: "film" },
];

export default function ViewModeSheet({
  visible,
  onClose,
  selected,
  onSelect,
}: ViewModeSheetProps) {
  const colors = useColors();
  const safeAreaInsets = useSafeAreaInsets();

  const data = useMemo(() => OPTIONS, []);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ThemedText type="subtitle" style={{ fontSize: 18, marginBottom: 8 }}>
        View mode
      </ThemedText>

      <FlatList
        data={data}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{
          paddingBottom: 16 + safeAreaInsets.bottom + 24,
        }}
        ItemSeparatorComponent={() => (
          <View
            style={[styles.separator, { backgroundColor: colors.tertiary }]}
          />
        )}
        renderItem={({ item }) => {
          const isSelected = item.key === selected;
          const iconColor = isSelected ? colors.primary : colors.text;

          return (
            <Pressable
              onPress={() => onSelect(item.key)}
              style={({ hovered, pressed }) => {
                let backgroundColor = "transparent" as string;
                if (hovered || pressed) {
                  backgroundColor = colors.secondary;
                }

                let borderColor = colors.tertiary as string;
                if (isSelected) {
                  borderColor = colors.primary;
                }

                return [styles.row, { backgroundColor, borderColor }];
              }}
              accessibilityRole="button"
              accessibilityLabel={item.label}
            >
              <Ionicons
                name={item.icon}
                size={18}
                color={iconColor}
                style={{ marginRight: 10 }}
              />
              <ThemedText style={{ fontSize: 16, flex: 1 }}>
                {item.label}
              </ThemedText>
              {isSelected ? (
                <Ionicons name="checkmark" size={18} color={colors.primary} />
              ) : null}
            </Pressable>
          );
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  separator: {
    height: 8,
    opacity: 0.2,
  },
});
