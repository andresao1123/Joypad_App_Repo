import { ThemedText } from "@/components/ThemedText";
import BottomSheet from "@/components/ui/BottomSheet";
import useColors from "@/hooks/useColors";
import { OrderingOption, RawgOrdering } from "@/types/api/Games";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface OrderingSheetProps {
  visible: boolean;
  onClose: () => void;
  selected: RawgOrdering;
  onSelect: (value: RawgOrdering) => void;
}

const ORDERING_OPTIONS: OrderingOption[] = [
  { key: "-rating", label: "Top rated" },
  { key: "rating", label: "Lowest rated" },
  { key: "-metacritic", label: "Metacritic (high to low)" },
  { key: "metacritic", label: "Metacritic (low to high)" },
  { key: "-released", label: "Newest release" },
  { key: "released", label: "Oldest release" },
  { key: "-added", label: "Recently added" },
  { key: "-updated", label: "Recently updated" },
  { key: "-name", label: "Name (Z → A)" },
  { key: "name", label: "Name (A → Z)" },
];

export default function OrderingSheet({
  visible,
  onClose,
  selected,
  onSelect,
}: OrderingSheetProps) {
  const colors = useColors();
  const safeAreaInsets = useSafeAreaInsets();

  const data = useMemo(() => ORDERING_OPTIONS, []);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ThemedText type="subtitle" style={{ fontSize: 18, marginBottom: 8 }}>
        Sort by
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

          return (
            <Pressable
              onPress={() => onSelect(item.key)}
              style={({ hovered, pressed }) => [
                styles.row,
                {
                  backgroundColor:
                    hovered || pressed ? colors.secondary : "transparent",
                  borderColor: isSelected ? colors.primary : colors.tertiary,
                },
              ]}
            >
              <ThemedText style={{ fontSize: 16, flex: 1 }}>
                {item.label}
              </ThemedText>
              {isSelected && (
                <Ionicons name="checkmark" size={18} color={colors.primary} />
              )}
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
