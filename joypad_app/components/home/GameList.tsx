import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors } from "@/constants/Colors";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.9; // Single card per row
const CARD_HEIGHT = 220;

interface GameListProps {
  games: Game[];
  isLoading?: boolean;
  onGamePress?: (game: Game) => void;
  onEndReached?: () => void;
  isFetchingMore?: boolean;
}

interface GameCardProps {
  game: Game;
  onPress?: (game: Game) => void;
}

function GameCard({ game, onPress }: GameCardProps) {
  const colors = useColors();
  const styles = createStyles(colors);

  const handlePress = () => {
    onPress?.(game);
  };

  const renderRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <View style={styles.ratingContainer}>
        {Array.from({ length: fullStars }, (_, i) => (
          <ThemedText key={`full-${i}`} style={styles.star}>
            ★
          </ThemedText>
        ))}
        {hasHalfStar && <ThemedText style={styles.halfStar}>★</ThemedText>}
        {Array.from({ length: emptyStars }, (_, i) => (
          <ThemedText key={`empty-${i}`} style={styles.emptyStar}>
            ☆
          </ThemedText>
        ))}
      </View>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <ThemedView style={styles.card}>
        <Image
          source={{ uri: game.background_image }}
          style={styles.gameImage}
          resizeMode="cover"
        />

        <View style={styles.overlay}>
          <View style={styles.contentContainer}>
            <ThemedText
              style={styles.gameTitle}
              numberOfLines={2}
              type="defaultSemiBold"
            >
              {game.name}
            </ThemedText>

            <View style={styles.detailsRow}>
              <View style={styles.ratingBadge}>
                {renderRatingStars(game.rating)}
                <ThemedText style={styles.ratingText} type="default">
                  {game.rating.toFixed(1)}
                </ThemedText>
              </View>

              {game.metacritic > 0 && (
                <View style={styles.metacriticBadge}>
                  <ThemedText style={styles.metacriticText} type="default">
                    {game.metacritic}
                  </ThemedText>
                </View>
              )}
            </View>

            <ThemedText style={styles.releaseDate} type="default">
              {formatDate(game.released)}
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}

export default function GameList({
  games,
  isLoading = false,
  onGamePress,
  onEndReached,
  isFetchingMore = false,
}: GameListProps) {
  const colors = useColors();
  const styles = createStyles(colors);
  const safeAreaInsets = useSafeAreaInsets();
  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText style={styles.loadingText} type="default">
          Loading games...
        </ThemedText>
      </ThemedView>
    );
  }

  if (!games || games.length === 0) {
    return (
      <ThemedView style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText} type="subtitle">
          No games found
        </ThemedText>
        <ThemedText style={styles.emptySubtext} type="default">
          Try refreshing or check your connection
        </ThemedText>
      </ThemedView>
    );
  }

  const renderFooter = () => {
    if (!isFetchingMore) {
      return null;
    }

    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color={colors.primary} />
        <ThemedText style={styles.footerText} type="default">
          Loading more games...
        </ThemedText>
      </View>
    );
  };

  const handleEndReached = () => {
    if (isFetchingMore) {
      return;
    }

    if (onEndReached) {
      onEndReached();
    }
  };

  return (
    <FlatList
      data={games}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => <GameCard game={item} onPress={onGamePress} />}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.listContainer,
        { paddingBottom: 20 + safeAreaInsets.bottom + 24 },
      ]}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListFooterComponent={renderFooter}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
    />
  );
}

const createStyles = (colors: typeof Colors.light | typeof Colors.dark) =>
  StyleSheet.create({
    listContainer: {
      paddingVertical: 20,
      paddingHorizontal: 20,
    },
    cardContainer: {
      alignSelf: "center",
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
    },
    card: {
      borderRadius: 12,
      overflow: "hidden",
      elevation: 6,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.25,
      shadowRadius: 6,
    },
    gameImage: {
      width: "100%",
      height: "100%",
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0, 0, 0, 0.4)",
      justifyContent: "flex-end",
    },
    contentContainer: {
      padding: 16,
      gap: 8,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 12,
    },
    gameTitle: {
      fontSize: 16,
      color: colors.text,
      textShadowColor: "rgba(0, 0, 0, 0.8)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4,
    },
    ratingBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      gap: 4,
    },
    ratingContainer: {
      flexDirection: "row",
    },
    star: {
      color: colors.primary,
      fontSize: 12,
    },
    halfStar: {
      color: colors.secondary,
      fontSize: 12,
      opacity: 0.7,
    },
    emptyStar: {
      color: colors.secondary,
      fontSize: 12,
      opacity: 0.3,
    },
    ratingText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: "600",
    },
    detailsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    releaseDate: {
      color: colors.text,
      fontSize: 12,
      opacity: 0.9,
    },
    metacriticBadge: {
      backgroundColor: "rgba(0, 128, 0, 0.8)",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    metacriticText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "600",
    },
    platformsContainer: {
      marginTop: 4,
    },
    platformsText: {
      color: colors.text,
      fontSize: 12,
      opacity: 0.8,
    },
    separator: {
      height: 16,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 16,
    },
    loadingText: {
      fontSize: 16,
      opacity: 0.7,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
    },
    emptyText: {
      textAlign: "center",
    },
    emptySubtext: {
      textAlign: "center",
      opacity: 0.6,
    },
    footerContainer: {
      paddingVertical: 20,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    footerText: {
      fontSize: 14,
      opacity: 0.7,
    },
  });
