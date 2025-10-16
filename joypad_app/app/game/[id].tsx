import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/Button";
import { getGameDetails } from "@/hooks/joypad_api/client/games";
import useColors from "@/hooks/useColors";
import { GameDetails } from "@/models/Game";
import { useNavigation } from "@react-navigation/native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import RenderHTML from "react-native-render-html";

const { width: screenWidth } = Dimensions.get("window");

export default function GameDetailsScreen() {
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [gameDetails, setGameDetails] = useState<GameDetails | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const colors = useColors();
  const panResponderRef = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (evt, gestureState) => {
        const swipeThreshold = 50;
        const swipeVelocityThreshold = 0.5;

        if (
          Math.abs(gestureState.vx) > swipeVelocityThreshold ||
          Math.abs(gestureState.dx) > swipeThreshold
        ) {
          if (gestureState.dx > 0) {
            setCurrentImageIndex((prevIndex) =>
              prevIndex === 0
                ? gameDetails?.background_image
                  ? 1
                  : 0
                : prevIndex - 1
            );
          } else if (gestureState.dx < 0) {
            setCurrentImageIndex((prevIndex) => {
              const imageCount = [
                gameDetails?.background_image,
                gameDetails?.background_image_additional,
              ].filter((img) => img).length;
              return prevIndex === imageCount - 1 ? 0 : prevIndex + 1;
            });
          }
        }
      },
    })
  ).current;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: gameDetails?.name || "Game",
      headerBackTitle: "Games",
      headerStyle: {
        backgroundColor: colors.background,
      },
      headerTitleStyle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: "600",
      },
      headerTintColor: colors.primary,
    });
  }, [navigation, gameDetails?.name, colors]);

  useEffect(() => {
    let isMounted = true;

    async function run() {
      try {
        setIsLoading(true);
        const response = await getGameDetails(id!);

        if (isMounted) {
          setGameDetails(response);
        }
      } catch {
        if (isMounted) {
          setErrorText("Failed to load game details");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (id) {
      run();
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <SafeScreen>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText style={{ marginTop: 16 }}>Loading…</ThemedText>
        </View>
      </SafeScreen>
    );
  }

  if (errorText) {
    return (
      <SafeScreen>
        <View style={styles.centerContainer}>
          <ThemedText style={{ color: colors.error, fontSize: 16 }}>
            {errorText}
          </ThemedText>
        </View>
      </SafeScreen>
    );
  }

  if (!gameDetails) {
    return (
      <SafeScreen>
        <View style={styles.centerContainer}>
          <ThemedText>No game details available</ThemedText>
        </View>
      </SafeScreen>
    );
  }

  const gameImages = [
    gameDetails.background_image,
    gameDetails.background_image_additional,
  ].filter((img) => img);

  const hasMultipleImages = gameImages.length > 1;

  return (
    <SafeScreen
      style={{ paddingHorizontal: 0 }}
      edges={["left", "right", "bottom"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={true}
        contentInsetAdjustmentBehavior="never"
      >
        {gameImages.length > 0 ? (
          <View
            style={styles.galleryContainer}
            {...panResponderRef.panHandlers}
          >
            <Image
              source={{ uri: gameImages[currentImageIndex] }}
              style={styles.heroImage}
              resizeMode="cover"
            />

            <View style={styles.paginationOverlay}>
              <View style={styles.paginationDots}>
                {gameImages.map((_, index) => (
                  <Pressable
                    key={index}
                    style={[
                      styles.dot,
                      {
                        backgroundColor:
                          index === currentImageIndex
                            ? colors.primary
                            : colors.tertiary,
                      },
                    ]}
                    onPress={() => setCurrentImageIndex(index)}
                  />
                ))}
              </View>

              {hasMultipleImages ? (
                <ThemedText style={styles.imageCounter}>
                  {currentImageIndex + 1}/{gameImages.length}
                </ThemedText>
              ) : null}
            </View>
          </View>
        ) : null}

        <View style={styles.contentPadding}>
          {gameDetails.tba ? (
            <View
              style={[
                styles.tbaBadge,
                { backgroundColor: colors.tertiary, marginBottom: 16 },
              ]}
            >
              <ThemedText style={{ fontSize: 12, fontWeight: "600" }}>
                TBA
              </ThemedText>
            </View>
          ) : null}

          {gameDetails.released ||
          gameDetails.rating > 0 ||
          gameDetails.metacritic ||
          (gameDetails.playtime && gameDetails.playtime > 0) ? (
            <View style={styles.infoRow}>
              {gameDetails.released ? (
                <View style={styles.infoItem}>
                  <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                    Released
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={{ marginTop: 4 }}>
                    {new Date(gameDetails.released).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      }
                    )}
                  </ThemedText>
                </View>
              ) : null}

              {gameDetails.rating > 0 ? (
                <View style={styles.infoItem}>
                  <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                    Rating
                  </ThemedText>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ marginTop: 4, color: colors.primary }}
                  >
                    {gameDetails.rating.toFixed(1)}/5
                  </ThemedText>
                </View>
              ) : null}

              {gameDetails.metacritic ? (
                <View style={styles.infoItem}>
                  <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                    Metacritic
                  </ThemedText>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ marginTop: 4, color: colors.primary }}
                  >
                    {gameDetails.metacritic}
                  </ThemedText>
                </View>
              ) : null}

              {gameDetails.playtime && gameDetails.playtime > 0 ? (
                <View style={styles.infoItem}>
                  <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                    Avg. Playtime
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={{ marginTop: 4 }}>
                    {gameDetails.playtime}h
                  </ThemedText>
                </View>
              ) : null}
            </View>
          ) : null}

          {gameDetails.esrb_rating ? (
            <View
              style={[
                styles.esrbSection,
                {
                  borderColor: colors.surfaceBorder,
                  backgroundColor: colors.surface,
                },
              ]}
            >
              <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                Content Rating
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={{ marginTop: 6, color: colors.primary }}
              >
                {gameDetails.esrb_rating.name}
              </ThemedText>
            </View>
          ) : null}

          {gameDetails.description ? (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                About
              </ThemedText>
              <RenderHTML
                contentWidth={screenWidth - 32}
                source={{ html: gameDetails.description }}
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
          ) : null}

          {gameDetails.platforms && gameDetails.platforms.length > 0 ? (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Platforms
              </ThemedText>
              <View style={styles.platformsGrid}>
                {gameDetails.platforms.map((platformItem, index) => (
                  <View
                    key={index}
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
                        style={{
                          fontSize: 11,
                          color: colors.textMuted,
                          marginTop: 4,
                        }}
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
          ) : null}

          {gameDetails.game_stores && gameDetails.game_stores.length > 0 ? (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Available On
              </ThemedText>
              <View style={styles.storesContainer}>
                {gameDetails.game_stores.map((store, index) => (
                  <Pressable
                    key={index}
                    onPress={() => {
                      if (store.game_url) {
                        Linking.openURL(store.game_url);
                      }
                    }}
                    style={[
                      styles.storeItem,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.surfaceBorder,
                      },
                    ]}
                  >
                    <View style={styles.storeIconContainer}>
                      <Image
                        source={{
                          uri: `/assets/images/stores_images/${store.name}.png`,
                        }}
                        style={styles.storeIcon}
                        resizeMode="contain"
                      />
                    </View>
                    <ThemedText type="defaultSemiBold" style={{ marginTop: 8 }}>
                      {store.name}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Community & Content
            </ThemedText>
            <View style={styles.statsGrid}>
              {(gameDetails.ratings_count ?? 0) > 0 ? (
                <View
                  style={[
                    styles.statCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.surfaceBorder,
                    },
                  ]}
                >
                  <ThemedText
                    style={{
                      fontSize: 20,
                      fontWeight: "bold",
                      color: colors.primary,
                    }}
                  >
                    {gameDetails.ratings_count?.toLocaleString()}
                  </ThemedText>
                  <ThemedText
                    style={{
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 4,
                    }}
                  >
                    Ratings
                  </ThemedText>
                </View>
              ) : null}

              {gameDetails.screenshots_count &&
              gameDetails.screenshots_count > 0 ? (
                <View
                  style={[
                    styles.statCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.surfaceBorder,
                    },
                  ]}
                >
                  <ThemedText
                    style={{
                      fontSize: 20,
                      fontWeight: "bold",
                      color: colors.primary,
                    }}
                  >
                    {gameDetails.screenshots_count}
                  </ThemedText>
                  <ThemedText
                    style={{
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 4,
                    }}
                  >
                    Screenshots
                  </ThemedText>
                </View>
              ) : null}

              {gameDetails.achievements_count &&
              gameDetails.achievements_count > 0 ? (
                <View
                  style={[
                    styles.statCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.surfaceBorder,
                    },
                  ]}
                >
                  <ThemedText
                    style={{
                      fontSize: 20,
                      fontWeight: "bold",
                      color: colors.primary,
                    }}
                  >
                    {gameDetails.achievements_count}
                  </ThemedText>
                  <ThemedText
                    style={{
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 4,
                    }}
                  >
                    Achievements
                  </ThemedText>
                </View>
              ) : null}

              {gameDetails.reviews_text_count ? (
                <View
                  style={[
                    styles.statCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.surfaceBorder,
                    },
                  ]}
                >
                  <ThemedText
                    style={{
                      fontSize: 20,
                      fontWeight: "bold",
                      color: colors.primary,
                    }}
                  >
                    {gameDetails.reviews_text_count}
                  </ThemedText>
                  <ThemedText
                    style={{
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 4,
                    }}
                  >
                    Reviews
                  </ThemedText>
                </View>
              ) : null}
            </View>
          </View>

          {gameDetails.website ? (
            <View style={styles.section}>
              <Button
                title="Visit Official Website"
                size="lg"
                onPress={() => Linking.openURL(gameDetails.website)}
              />
            </View>
          ) : null}

          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Game Info
            </ThemedText>

            {gameDetails.alternative_names &&
            gameDetails.alternative_names.length > 0 ? (
              <View style={styles.metadataItem}>
                <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                  Also Known As
                </ThemedText>
                <ThemedText
                  style={{ marginTop: 4, color: colors.textSecondary }}
                >
                  {gameDetails.alternative_names.join(", ")}
                </ThemedText>
              </View>
            ) : null}

            {gameDetails.added && gameDetails.added > 0 ? (
              <View style={styles.metadataItem}>
                <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                  Added to Library
                </ThemedText>
                <ThemedText
                  style={{ marginTop: 4, color: colors.textSecondary }}
                >
                  {gameDetails.added.toLocaleString()} times
                </ThemedText>
              </View>
            ) : null}

            {gameDetails.suggestions_count &&
            gameDetails.suggestions_count > 0 ? (
              <View style={styles.metadataItem}>
                <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                  Suggestions
                </ThemedText>
                <ThemedText
                  style={{ marginTop: 4, color: colors.textSecondary }}
                >
                  {gameDetails.suggestions_count.toLocaleString()} suggestions
                </ThemedText>
              </View>
            ) : null}

            {gameDetails.updated ? (
              <View style={styles.metadataItem}>
                <ThemedText style={{ fontSize: 12, color: colors.textMuted }}>
                  Last Updated
                </ThemedText>
                <ThemedText
                  style={{ marginTop: 4, color: colors.textSecondary }}
                >
                  {new Date(gameDetails.updated).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </ThemedText>
              </View>
            ) : null}
          </View>

          {gameDetails.reddit_url ? (
            <View style={styles.section}>
              <Button
                title="View on Reddit"
                variant="outlined"
                size="lg"
                onPress={() => Linking.openURL(gameDetails.reddit_url!)}
              />
            </View>
          ) : null}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  galleryContainer: {
    position: "relative",
    width: screenWidth,
    height: 300,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  paginationOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  paginationDots: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  imageCounter: {
    fontSize: 12,
    fontWeight: "600",
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingTop: 0,
  },
  titleSection: {
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  gameTitle: {
    flex: 1,
  },
  tbaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  infoItem: {
    flex: 1,
  },
  esrbSection: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
  },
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
  storesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  storeItem: {
    width: "31%",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  storeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 6,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  storeIcon: {
    width: 32,
    height: 32,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "48%",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  metadataItem: {
    marginBottom: 12,
  },
});
