import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import GameList from "@/components/home/GameList";
import TextField from "@/components/ui/TextField";
import useGameSearch from "@/hooks/joypad_api/useGameSearch";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

const RESULTS_STEP = 10;

export default function SearchScreen() {
  const colors = useColors();
  const [searchInputValue, setSearchInputValue] = useState("");
  const [submittedQueryValue, setSubmittedQueryValue] = useState("");
  const [visibleResultsCount, setVisibleResultsCount] = useState(RESULTS_STEP);

  const { data, isPending, isFetching, error, refetch } = useGameSearch({
    query: submittedQueryValue,
    ordering: "-rating",
  });

  const allResults = useMemo(() => {
    if (!data?.results) {
      return [] as Game[];
    }

    if (submittedQueryValue.length === 0) {
      return [] as Game[];
    }

    const normalizedQueryValue = submittedQueryValue.toLowerCase();

    return data.results.filter((gameItem) => {
      const gameNameMatches = gameItem.name
        .toLowerCase()
        .includes(normalizedQueryValue);

      if (gameNameMatches) {
        return true;
      }

      const slugMatches = gameItem.slug
        .toLowerCase()
        .includes(normalizedQueryValue);

      if (slugMatches) {
        return true;
      }

      const platformMatches = Array.isArray(gameItem.platforms)
        ? gameItem.platforms.some((platformWrapper) =>
            platformWrapper.platform.name
              .toLowerCase()
              .includes(normalizedQueryValue)
          )
        : false;

      return platformMatches;
    });
  }, [data?.results, submittedQueryValue]);

  useEffect(() => {
    setVisibleResultsCount(RESULTS_STEP);
  }, [submittedQueryValue, data?.results]);

  const visibleResults = useMemo(() => {
    if (allResults.length === 0) {
      return [] as Game[];
    }

    return allResults.slice(0, visibleResultsCount);
  }, [allResults, visibleResultsCount]);

  const hasMoreResults = visibleResults.length < allResults.length;

  const hasActiveQuery = submittedQueryValue.length > 0;
  const isInitialLoading = hasActiveQuery && isPending;
  const isRefreshing = hasActiveQuery && isFetching && Boolean(data);
  const isSearchInFlight = hasActiveQuery && (isInitialLoading || isRefreshing);

  const handleSearchSubmit = () => {
    const normalizedValue = searchInputValue.trim();

    if (normalizedValue.length === 0) {
      setSubmittedQueryValue("");
      setVisibleResultsCount(RESULTS_STEP);
      Keyboard.dismiss();
      return;
    }

    if (normalizedValue === submittedQueryValue) {
      refetch();
      Keyboard.dismiss();
      return;
    }

    setSubmittedQueryValue(normalizedValue);
    Keyboard.dismiss();
  };

  const handleLoadMoreResults = () => {
    if (!hasMoreResults) {
      return;
    }

    setVisibleResultsCount((previousCount) => previousCount + RESULTS_STEP);
  };

  const handleGamePress = (gameItem: Game) => {
    router.push({
      pathname: "/game/[id]",
      params: { id: String(gameItem.id) },
    });
  };

  const renderSearchAccessory = () => {
    const trimmedValue = searchInputValue.trim();
    const isInputEmpty = trimmedValue.length === 0;
    const isButtonDisabled = isInputEmpty || isSearchInFlight;

    let buttonOpacity = 1;
    if (isInputEmpty) {
      buttonOpacity = 0.6;
    }

    let arrowColor = colors.primary;
    if (isInputEmpty) {
      arrowColor = colors.tertiary;
    }

    let accessoryContent: ReactNode = (
      <Ionicons name="arrow-forward" size={18} color={arrowColor} />
    );

    if (isSearchInFlight) {
      accessoryContent = (
        <ActivityIndicator size="small" color={colors.primary} />
      );
    }

    return (
      <Pressable
        accessibilityRole="button"
        onPress={handleSearchSubmit}
        disabled={isButtonDisabled}
        style={({ pressed }) => [
          styles.searchActionButton,
          {
            backgroundColor: pressed ? colors.primary : colors.background,
            borderColor: colors.primary,
            opacity: buttonOpacity,
          },
        ]}
      >
        {accessoryContent}
      </Pressable>
    );
  };

  let loadingBanner: ReactNode = null;

  if (isRefreshing) {
    loadingBanner = (
      <View style={styles.loadingBanner}>
        <ActivityIndicator size="small" color={colors.primary} />
        <ThemedText style={styles.loadingText}>Searching games...</ThemedText>
      </View>
    );
  }

  let errorBanner: ReactNode = null;

  if (error) {
    errorBanner = (
      <ThemedText style={[styles.errorText, { color: colors.error }]}>
        Something went wrong. Please try again.
      </ThemedText>
    );
  }

  let resultsContent: ReactNode = null;

  if (visibleResults.length > 0) {
    resultsContent = (
      <View style={styles.resultsContainer}>
        <GameList
          games={visibleResults}
          isLoading={isInitialLoading}
          onGamePress={handleGamePress}
          onEndReached={handleLoadMoreResults}
          isFetchingMore={false}
          viewMode="list"
        />
      </View>
    );
  }

  const canShowEmptyState =
    submittedQueryValue.length > 0 && !isInitialLoading && !error;

  if (!resultsContent && canShowEmptyState) {
    resultsContent = (
      <View style={styles.emptyStateContainer}>
        <View style={[styles.emptyBadge, { borderColor: colors.primary }]}>
          <Ionicons name="sparkles" size={18} color={colors.primary} />
        </View>
        <ThemedText type="subtitle" style={styles.emptyTitle}>
          No games matched your search
        </ThemedText>
        <ThemedText style={styles.emptyMessage}>
          Try refining your keywords, exploring a different platform, or
          searching by genre to uncover more results.
        </ThemedText>
      </View>
    );
  }

  if (!resultsContent) {
    resultsContent = (
      <View style={styles.placeholderContainer}>
        <View
          style={[styles.placeholderBadge, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="compass" size={20} color={colors.background} />
        </View>
        <ThemedText type="subtitle" style={styles.placeholderTitle}>
          Start with a favorite series or genre
        </ThemedText>
        <ThemedText style={styles.placeholderMessage}>
          Unsure where to begin? Try searching for action adventures, cozy indie
          hits, or the platform you play on the most.
        </ThemedText>
      </View>
    );
  }

  return (
    <SafeScreen backgroundColor={colors.secondary}>
      <View style={styles.container}>
        <LinearGradient
          colors={[colors.background, colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroContainer}
        >
          <View style={styles.heroContent}>
            <View
              style={[
                styles.heroIconWrapper,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Ionicons name="planet" size={28} color={colors.primary} />
            </View>
            <ThemedText type="title" style={styles.heroTitle}>
              Discover your next adventure
            </ThemedText>
          </View>
        </LinearGradient>

        <View style={styles.searchBarContainer}>
          <TextField
            value={searchInputValue}
            onChangeText={setSearchInputValue}
            placeholder="Search by title, genre, or platform"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={handleSearchSubmit}
            renderStartAccessory={() => (
              <View style={styles.searchIconWrapper}>
                <Ionicons name="search" size={18} color={colors.primary} />
              </View>
            )}
            renderEndAccessory={renderSearchAccessory}
          />
        </View>

        {loadingBanner}

        {errorBanner}

        {resultsContent}
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroContainer: {
    marginHorizontal: 20,
    marginTop: 18,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  heroContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  heroIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heroTitle: {
    flex: 1,
    fontSize: 24,
    lineHeight: 28,
  },
  searchBarContainer: {
    marginTop: 28,
    marginHorizontal: 20,
  },
  searchIconWrapper: {
    marginRight: 8,
  },
  searchActionButton: {
    marginLeft: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  resultsContainer: {
    flex: 1,
    marginTop: 16,
  },
  emptyStateContainer: {
    marginTop: 48,
    marginHorizontal: 32,
    alignItems: "center",
    gap: 16,
  },
  emptyBadge: {
    borderWidth: 1,
    borderRadius: 22,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    textAlign: "center",
  },
  emptyMessage: {
    textAlign: "center",
    lineHeight: 22,
    opacity: 0.8,
  },
  placeholderContainer: {
    marginTop: 64,
    marginHorizontal: 32,
    alignItems: "center",
    gap: 18,
  },
  placeholderBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderTitle: {
    textAlign: "center",
  },
  placeholderMessage: {
    textAlign: "center",
    lineHeight: 22,
    opacity: 0.85,
  },
  errorText: {
    marginTop: 24,
    textAlign: "center",
    marginHorizontal: 32,
  },
  loadingBanner: {
    marginTop: 16,
    marginHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 15,
    opacity: 0.8,
  },
});
