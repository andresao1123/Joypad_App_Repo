import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import FavoriteHeart from "@/components/FavoriteHeart";
import { Colors } from "@/constants/Colors";
import useColors from "@/hooks/useColors";
import { Game } from "@/models/Game";
import { GameListView } from "@/types/ui/GameList";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";

const { width, height } = Dimensions.get("window");
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = 220;
const GRID_GAP = 10;
const GRID_COLUMNS = 3;
const GRID_HORIZONTAL_PADDING = 20;
const GRID_TILE_WIDTH = Math.floor(
  (width - GRID_HORIZONTAL_PADDING * 2 - GRID_GAP * (GRID_COLUMNS - 1)) /
    GRID_COLUMNS
);
const IMMERSIVE_GAP = 12;
const IMMERSIVE_CARD_HEIGHT = height - 290;
const IMMERSIVE_IMAGE_HEIGHT = Math.round(IMMERSIVE_CARD_HEIGHT * 0.48);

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
      style={styles.rowContainer}
      onPress={handlePress}
      activeOpacity={0.85}
    >
      <Image
        source={{ uri: game.background_image }}
        style={styles.rowImage}
        resizeMode="cover"
      />

      <View style={styles.rowContent}>
        <ThemedText
          style={styles.rowTitle}
          numberOfLines={1}
          type="defaultSemiBold"
        >
          {game.name}
        </ThemedText>

        <View style={styles.rowMeta}>
          <View style={styles.ratingBadge}>
            {renderRatingStars(game.rating)}
            <ThemedText style={styles.ratingText} type="default">
              {game.rating.toFixed(1)}
            </ThemedText>
          </View>

          {game.metacritic > 0 ? (
            <View style={styles.rowMetacriticBadge}>
              <ThemedText style={styles.rowMetacriticText}>
                {game.metacritic}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <ThemedText style={styles.rowSubtext} numberOfLines={1}>
          {formatDate(game.released)}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

export default function GameList({
  games,
  isLoading = false,
  onGamePress,
  onEndReached,
  isFetchingMore = false,
  viewMode = "immersive",
}: GameListProps & { viewMode?: GameListView }) {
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

  // no header in this component; controls are external

  const gridTileWidth = GRID_TILE_WIDTH;

  const renderGridItem = ({ item }: { item: Game }) => {
  return (
    <TouchableOpacity
      style={{ width: gridTileWidth, marginBottom: GRID_GAP }}
      onPress={() => onGamePress?.(item)}
      activeOpacity={0.85}
    >
      <ThemedView style={[styles.gridTile, { height: gridTileWidth * 1.2 }]}>
        <Image
          source={{ uri: item.background_image }}
          style={styles.gridImage}
          resizeMode="cover"
        />
        
        <View style={styles.favoriteIcon}>
          <FavoriteHeart game={{ id: item.id, name: item.name }} />
        </View>
      </ThemedView>

      <ThemedText numberOfLines={1} style={styles.gridTitle}>
        {item.name}
      </ThemedText>
    </TouchableOpacity>
  );
};


  const renderImmersiveItem = ({ item }: { item: Game; index: number }) => {
    const platformNames = Array.isArray(item.platforms)
      ? item.platforms.map((p) => p.platform.name)
      : [];

    const uniquePlatformNames = platformNames.filter((name, index) => {
      return platformNames.indexOf(name) === index;
    });

    const namesToShow = uniquePlatformNames.slice(0, 3);
    const hiddenCount = uniquePlatformNames.length - namesToShow.length;

    return (
      <TouchableOpacity
        style={{
          height: IMMERSIVE_CARD_HEIGHT,
          width: CARD_WIDTH,
          alignSelf: "center",
          marginBottom: IMMERSIVE_GAP,
        }}
        onPress={() => onGamePress?.(item)}
        activeOpacity={0.85}
      >
        <ThemedView style={styles.immersiveCard}>
          <View
            style={[
              styles.immersiveImageContainer,
              { height: IMMERSIVE_IMAGE_HEIGHT },
            ]}
          >
            <Image
              source={{ uri: item.background_image }}
              style={[
                styles.immersiveImage,
                { height: IMMERSIVE_IMAGE_HEIGHT },
              ]}
              resizeMode="cover"
            />
            <View style={styles.favoriteIconImmersive}>
              <FavoriteHeart game={{ id: item.id, name: item.name }} />
            </View>
            <BlurView intensity={28} tint="dark" style={styles.floatingPill}>
              <View style={styles.pillRow}>
                <ThemedText style={styles.pillStar}>★</ThemedText>
                <ThemedText style={styles.pillRatingText} type="default">
                  {item.rating.toFixed(1)}
                </ThemedText>
                {item.metacritic > 0 ? (
                  <ThemedView style={styles.pillMetacritic}>
                    <ThemedText
                      style={styles.pillMetacriticText}
                      type="default"
                    >
                      {item.metacritic}
                    </ThemedText>
                  </ThemedView>
                ) : null}
              </View>
            </BlurView>

            <View style={styles.immersiveGradientOverlay}>
              <LinearGradient
                colors={["transparent", colors.background]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />

              {platformNames.length > 0 ? (
                <View style={styles.platformsRow}>
                  {namesToShow.map((name) => (
                    <ThemedView key={name} style={styles.platformChip}>
                      <ThemedText
                        style={styles.platformChipText}
                        numberOfLines={1}
                      >
                        {name}
                      </ThemedText>
                    </ThemedView>
                  ))}
                  {hiddenCount > 0 ? (
                    <ThemedView key="more" style={styles.platformChip}>
                      <ThemedText
                        style={styles.platformChipText}
                        numberOfLines={1}
                      >
                        {`+${hiddenCount}`}
                      </ThemedText>
                    </ThemedView>
                  ) : null}
                </View>
              ) : null}
            </View>
          </View>
          <View style={styles.immersiveInfo}>
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.immersiveInfoContent}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            >
              <ThemedText
                style={styles.immersiveTitle}
                numberOfLines={2}
                type="defaultSemiBold"
              >
                {item.name}
              </ThemedText>
              <View style={styles.mosaicGrid}>
                {item.ratings_count ? (
                  <View style={styles.mosaicTile}>
                    <Ionicons name="star" size={14} color={colors.primary} />
                    <ThemedText style={styles.mosaicValue} numberOfLines={1}>
                      {item.ratings_count}
                    </ThemedText>
                    <ThemedText style={styles.mosaicLabel} numberOfLines={1}>
                      Ratings
                    </ThemedText>
                  </View>
                ) : null}
                {item.reviews_text_count ? (
                  <View style={styles.mosaicTile}>
                    <Ionicons
                      name="chatbubbles"
                      size={14}
                      color={colors.text}
                    />
                    <ThemedText style={styles.mosaicValue} numberOfLines={1}>
                      {item.reviews_text_count}
                    </ThemedText>
                    <ThemedText style={styles.mosaicLabel} numberOfLines={1}>
                      Reviews
                    </ThemedText>
                  </View>
                ) : null}
                {item.added || item.suggestions_count ? (
                  <View style={styles.mosaicRow}>
                    {item.added ? (
                      <View style={[styles.mosaicTile, styles.mosaicHalf]}>
                        <Ionicons
                          name="person-add"
                          size={14}
                          color={colors.text}
                        />
                        <ThemedText
                          style={styles.mosaicValue}
                          numberOfLines={1}
                        >
                          {item.added}
                        </ThemedText>
                        <ThemedText
                          style={styles.mosaicLabel}
                          numberOfLines={1}
                        >
                          Added
                        </ThemedText>
                      </View>
                    ) : null}
                    {item.suggestions_count ? (
                      <View style={[styles.mosaicTile, styles.mosaicHalf]}>
                        <Ionicons
                          name="sparkles"
                          size={14}
                          color={colors.text}
                        />
                        <ThemedText
                          style={styles.mosaicValue}
                          numberOfLines={1}
                        >
                          {item.suggestions_count}
                        </ThemedText>
                        <ThemedText
                          style={styles.mosaicLabel}
                          numberOfLines={1}
                        >
                          Suggestions
                        </ThemedText>
                      </View>
                    ) : null}
                  </View>
                ) : null}
                {item.released ? (
                  <View style={styles.mosaicTile}>
                    <Ionicons name="calendar" size={14} color={colors.text} />
                    <ThemedText style={styles.mosaicValue} numberOfLines={1}>
                      {new Date(item.released).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </ThemedText>
                    <ThemedText style={styles.mosaicLabel} numberOfLines={1}>
                      Release
                    </ThemedText>
                  </View>
                ) : null}
                {item.esrb_rating?.name ? (
                  <View style={[styles.mosaicTile, styles.mosaicWide]}>
                    <Ionicons name="shield" size={14} color={colors.text} />
                    <ThemedText style={styles.mosaicValue} numberOfLines={1}>
                      {item.esrb_rating.name}
                    </ThemedText>
                    <ThemedText style={styles.mosaicLabel} numberOfLines={1}>
                      ESRB
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            </ScrollView>
          </View>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <FlatList
        key={viewMode}
        data={games}
        keyExtractor={(item) => item.id.toString()}
        renderItem={
          viewMode === "list"
            ? ({ item }) => <GameCard game={item} onPress={onGamePress} />
            : viewMode === "grid"
            ? renderGridItem
            : renderImmersiveItem
        }
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={undefined}
        stickyHeaderIndices={[]}
        contentContainerStyle={[
          styles.listContainer,
          { paddingBottom: 20 + safeAreaInsets.bottom + 24 },
          viewMode === "grid"
            ? { paddingHorizontal: GRID_HORIZONTAL_PADDING }
            : {},
          viewMode === "immersive"
            ? { paddingHorizontal: 0, paddingTop: safeAreaInsets.top + 8 }
            : {},
        ]}
        ItemSeparatorComponent={
          viewMode === "list"
            ? () => <View style={styles.separator} />
            : undefined
        }
        ListFooterComponent={renderFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        numColumns={viewMode === "grid" ? GRID_COLUMNS : 1}
        columnWrapperStyle={viewMode === "grid" ? { gap: GRID_GAP } : undefined}
        snapToInterval={
          viewMode === "immersive"
            ? IMMERSIVE_CARD_HEIGHT + IMMERSIVE_GAP
            : undefined
        }
        decelerationRate={viewMode === "immersive" ? "fast" : undefined}
        disableIntervalMomentum={viewMode === "immersive" ? true : undefined}
        getItemLayout={
          viewMode === "immersive"
            ? (_data, index) => ({
                length: IMMERSIVE_CARD_HEIGHT + IMMERSIVE_GAP,
                offset: (IMMERSIVE_CARD_HEIGHT + IMMERSIVE_GAP) * index,
                index,
              })
            : undefined
        }
      />

      {/* external view mode selector lives in Home screen */}
    </>
  );
}

const createStyles = (colors: typeof Colors.light | typeof Colors.dark) =>
  StyleSheet.create({
    listContainer: {
      paddingVertical: 20,
      paddingHorizontal: 20,
    },
    rowContainer: {
      flexDirection: "row",
      alignItems: "stretch",
      gap: 12,
      padding: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.tertiary,
      backgroundColor: colors.background,
      overflow: "hidden",
    },
    rowImage: {
      alignSelf: "stretch",
      minHeight: 72,
      aspectRatio: 1,
      borderTopLeftRadius: 0,
      borderBottomLeftRadius: 0,
      borderTopRightRadius: 0,
      borderBottomRightRadius: 10,
      marginLeft: -10,
      marginVertical: -10,
    },
    rowContent: {
      flex: 1,
      gap: 6,
    },
    rowTitle: {
      fontSize: 16,
    },
    rowMeta: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    rowMetacriticBadge: {
      backgroundColor: colors.success,
      borderRadius: 8,
      paddingHorizontal: 6,
      paddingVertical: 2,
      opacity: 0.9,
    },
    rowMetacriticText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "600",
    },
    rowSubtext: {
      fontSize: 12,
      opacity: 0.85,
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
      shadowColor: colors.secondary,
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
      justifyContent: "flex-end",
    },
    overlayBg: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.secondary,
      opacity: 0.4,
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
      textShadowColor: colors.background,
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4,
    },
    ratingBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 0,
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
    playtime: {
      color: colors.text,
      fontSize: 12,
      opacity: 0.9,
    },
    metacriticBadge: {
      backgroundColor: colors.success,
      opacity: 0.9,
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
    mosaicGrid: {
      marginTop: 8,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    mosaicTile: {
      minWidth: (CARD_WIDTH - 16 * 2 - 8) / 2,
      flexGrow: 1,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.tertiary,
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: colors.background,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    mosaicWide: {
      minWidth: CARD_WIDTH - 16 * 2,
    },
    mosaicRow: {
      width: "100%",
      flexDirection: "row",
      gap: 8,
    },
    mosaicHalf: {
      flex: 1,
    },
    mosaicValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
      flexShrink: 1,
    },
    mosaicLabel: {
      marginLeft: "auto",
      color: colors.text,
      fontSize: 11,
      opacity: 0.7,
    },
    separator: {
      height: 16,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 16,
      backgroundColor: colors.secondary,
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
    gridTile: {
      borderRadius: 12,
      overflow: "hidden",
      elevation: 4,
      shadowColor: colors.secondary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      backgroundColor: colors.background,
    },
    gridImage: {
      width: "100%",
      height: "100%",
    },
    gridTitle: {
      fontSize: 12,
      marginTop: 6,
    },
    immersiveCard: {
      borderRadius: 16,
      overflow: "hidden",
      elevation: 8,
      shadowColor: colors.secondary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      backgroundColor: colors.background,
      flex: 1,
    },
    immersiveImageContainer: {
      position: "relative",
      width: "100%",
    },
    immersiveImage: {
      width: "100%",
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
    },
    imageCutLayer: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: -1,
      height: 120,
    },
    shapeLeft: {
      position: "absolute",
      left: -24,
      bottom: -36,
      width: 160,
      height: 160,
      borderRadius: 160,
      backgroundColor: colors.background,
    },
    shapeRight: {
      position: "absolute",
      right: -60,
      bottom: -64,
      width: 240,
      height: 240,
      borderRadius: 240,
      backgroundColor: colors.background,
    },
    floatingPill: {
      position: "absolute",
      top: 12,
      left: 12,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
      overflow: "hidden",
    },
    immersiveGradientOverlay: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 96,
      paddingHorizontal: 16,
      paddingBottom: 10,
      justifyContent: "flex-end",
    },

    pillRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    pillStar: {
      color: colors.primary,
      fontSize: 12,
    },
    pillRatingText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "600",
    },
    pillMetacritic: {
      borderRadius: 999,
      paddingHorizontal: 8,
      paddingVertical: 3,
      backgroundColor: colors.success,
    },
    pillMetacriticText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "600",
    },
    immersiveInfo: {
      padding: 16,
      gap: 8,
      flex: 1,
    },
    immersiveInfoContent: {
      paddingBottom: 8,
      gap: 8,
    },
    immersiveTitle: {
      fontSize: 20,
      color: colors.text,
      textShadowColor: colors.background,
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 6,
    },
    platformsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    platformChip: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.tertiary,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
      backgroundColor: colors.background,
    },
    platformChipText: {
      color: colors.text,
      fontSize: 11,
    },
    statsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
    },
    statText: {
      color: colors.text,
      fontSize: 12,
      opacity: 0.85,
    },
    favoriteIcon: {
      position: "absolute",
      top: 6,
      right: 6,
      backgroundColor: colors.borderColor,
      borderRadius: 999,
      padding: 4,
      borderWidth: 1,
      borderColor: "rgba(0,0,0,0.08)",
      shadowColor: "#000",
      shadowOpacity: 0.08,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    favoriteIconImmersive: {
      position: "absolute",
      top: 10,
      right: 10,
      backgroundColor: colors.borderColor,
      borderRadius: 999,
      padding: 6,
      borderWidth: 1,
      borderColor: "rgba(0,0,0,0.08)",
      shadowColor: "#000",
      shadowOpacity: 0.08,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },

  });
