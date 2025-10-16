import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import FiltersSheet from "@/components/home/FiltersSheet";
import GameList from "@/components/home/GameList";
import OrderingSheet from "@/components/home/OrderingSheet";
import ViewModeSheet from "@/components/home/ViewModeSheet";
import useInfiniteGamesApi from "@/hooks/api/useGames";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { RawgFilters, RawgOrdering } from "@/types/api/Games";
import { GameListView } from "@/types/ui/GameList";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

export default function HomeScreen() {
  const [ordering, setOrdering] = useState<RawgOrdering>("-rating");
  const [isOrderingVisible, setIsOrderingVisible] = useState(false);
  const [filters, setFilters] = useState<RawgFilters>({});
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const [viewMode, setViewMode] = useState<GameListView>("immersive");
  const [isViewModeVisible, setIsViewModeVisible] = useState(false);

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
    console.log("[Home] onGamePress: navigating", {
      id: game.id,
      name: game.name,
    });

    router.push({ pathname: "/game/[id]", params: { id: String(game.id) } });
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
            onPress={() => setIsViewModeVisible(true)}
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
            accessibilityLabel="Change view mode"
          >
            <Ionicons
              name={
                viewMode === "list"
                  ? "list"
                  : viewMode === "grid"
                  ? "grid"
                  : "film"
              }
              size={20}
              color={colors.text}
            />
          </Pressable>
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
        viewMode={viewMode}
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

      <ViewModeSheet
        visible={isViewModeVisible}
        onClose={() => setIsViewModeVisible(false)}
        selected={viewMode}
        onSelect={(value) => {
          setViewMode(value);
          setIsViewModeVisible(false);
        }}
      />
    </SafeScreen>
  );
}
