import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import FiltersSheet from "@/components/home/FiltersSheet";
import GameList from "@/components/home/GameList";
import OrderingSheet from "@/components/home/OrderingSheet";
import useInfiniteGamesApi from "@/hooks/api/useGames";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { RawgFilters, RawgOrdering } from "@/types/api/Games";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, View } from "react-native";

export default function HomeScreen() {
  const [ordering, setOrdering] = useState<RawgOrdering>("-rating");
  const [isOrderingVisible, setIsOrderingVisible] = useState(false);
  const [filters, setFilters] = useState<RawgFilters>({});
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    error,
  } = useInfiniteGamesApi(ordering, filters);

  const colors = useColors();

  const flattenedGames: Game[] =
    data?.pages.flatMap((page) => page.results) ?? [];

  const handleGamePress = (game: Game) => {
    console.log("Game pressed:", game.name);
  };

  return (
    <SafeScreen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          marginTop: 12,
          marginBottom: 8,
        }}
      >
        <ThemedText
          style={{
            fontSize: 28,
            fontWeight: "bold",
          }}
          type="title"
        >
          Game Library
        </ThemedText>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            onPress={() => setIsFiltersVisible(true)}
            style={({ hovered, pressed }) => [
              {
                padding: 10,
                borderRadius: 12,
                backgroundColor:
                  hovered || pressed ? colors.secondary : "transparent",
                borderWidth: 1,
                borderColor: colors.tertiary,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Filter games"
          >
            <Ionicons name="options-outline" size={20} color={colors.text} />
          </Pressable>

          <Pressable
            onPress={() => setIsOrderingVisible(true)}
            style={({ hovered, pressed }) => [
              {
                padding: 10,
                borderRadius: 12,
                backgroundColor:
                  hovered || pressed ? colors.secondary : "transparent",
                borderWidth: 1,
                borderColor: colors.tertiary,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Sort games"
          >
            <Ionicons name="filter-outline" size={20} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <GameList
        games={flattenedGames}
        isLoading={isLoading}
        onGamePress={handleGamePress}
        onEndReached={() => {
          if (hasNextPage) {
            fetchNextPage();
          }
        }}
        isFetchingMore={isFetchingNextPage}
      />

      {error && (
        <ThemedText
          style={{
            textAlign: "center",
            marginTop: 20,
            color: colors.error,
            fontSize: 16,
          }}
        >
          Failed to load games. Please try again.
        </ThemedText>
      )}

      <OrderingSheet
        visible={isOrderingVisible}
        onClose={() => setIsOrderingVisible(false)}
        selected={ordering}
        onSelect={(value) => {
          setOrdering(value);
          setIsOrderingVisible(false);
        }}
      />

      <FiltersSheet
        visible={isFiltersVisible}
        onClose={() => setIsFiltersVisible(false)}
        value={filters}
        onChange={(next) => setFilters(next)}
      />
    </SafeScreen>
  );
}
