import GameCommunityStats from "@/components/game/GameCommunityStats";
import GameDescription from "@/components/game/GameDescription";
import GameEsrbBadge from "@/components/game/GameEsrbBadge";
import GameGallery from "@/components/game/GameGallery";
import GameInfoList from "@/components/game/GameInfoList";
import GamePlatformsGrid from "@/components/game/GamePlatformsGrid";
import GameQuickFacts from "@/components/game/GameQuickFacts";
import GameStoresGrid from "@/components/game/GameStoresGrid";
import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/Button";
import { UserContext } from "@/contexts/userContext";
import useFavorites from "@/hooks/api/useFavorites";
import { getGameDetails } from "@/hooks/joypad_api/client/games";
import useColors from "@/hooks/useColors";
import { GameDetails } from "@/models/Game";
import { useNavigation } from "@react-navigation/native";
import { useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { showMessage } from "react-native-flash-message";

import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

export default function GameDetailsScreen() {
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [gameDetails, setGameDetails] = useState<GameDetails | null>(null);
  const colors = useColors();

  const { user } = useContext(UserContext);
  const userId = user?.id ? Number(user.id) : undefined;
  const { favorites, add, remove, addPending, removing } = useFavorites(userId);

  const isFav = useMemo(
    () => favorites.some((f) => String(f.game_id) === String(id)),
    [favorites, id]
  );

  const onToggleFavorite = async () => {
    if (!id) return;
    try {
      if (isFav) {
        await remove(id as string);
        showMessage({
          message: "Removed from Favorites",
          type: "success",
          position: "bottom",
        });
      } else {
        await add(id as string);
        showMessage({
          message: "Added to Favorites",
          type: "success",
          position: "bottom",
        });
      }
    } catch (e: any) {
      showMessage({
        message: "Action failed",
        description: e?.message || "Something went wrong",
        type: "danger",
        position: "bottom",
      });
    }
  };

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
  ].filter((img) => img) as string[];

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
        {gameImages.length > 0 ? <GameGallery imageUrls={gameImages} /> : null}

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
            <GameQuickFacts
              data={{
                released: gameDetails.released,
                rating: gameDetails.rating,
                metacritic: gameDetails.metacritic,
                playtime: gameDetails.playtime,
              }}
            />
          ) : null}

          {gameDetails.esrb_rating ? (
            <GameEsrbBadge name={gameDetails.esrb_rating.name} />
          ) : null}

          {gameDetails.description ? (
            <GameDescription html={gameDetails.description} />
          ) : null}

          {gameDetails.game_stores && gameDetails.game_stores.length > 0 ? (
            <GameStoresGrid stores={gameDetails.game_stores as any} />
          ) : null}

          {gameDetails.platforms && gameDetails.platforms.length > 0 ? (
            <GamePlatformsGrid platforms={gameDetails.platforms} />
          ) : null}

          <GameCommunityStats
            ratingsCount={gameDetails.ratings_count}
            screenshotsCount={gameDetails.screenshots_count}
            achievementsCount={gameDetails.achievements_count}
            reviewsTextCount={Number(gameDetails.reviews_text_count)}
          />

          <View style={styles.section}>
            <Button
              title={isFav ? "Remove from Favorites" : "Add to Favorite"}
              size="lg"
              variant="solid"
              onPress={onToggleFavorite}
              disabled={addPending || removing}
              loading={addPending || removing}
              style={
                isFav
                  ? { backgroundColor: colors.error, borderColor: colors.error }
                  : undefined
              }
            />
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

          <GameInfoList
            alternativeNames={gameDetails.alternative_names}
            added={gameDetails.added}
            suggestionsCount={gameDetails.suggestions_count}
            updated={gameDetails.updated}
          />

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
