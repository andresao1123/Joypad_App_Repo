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
import {
  useCreateRating,
  useDeleteRating,
  useEditRating,
  useGameRatings
} from "@/hooks/api/useRatings";
import { getGameDetails } from "@/hooks/joypad_api/client/games";
import useColors from "@/hooks/useColors";
import { GameDetails } from "@/models/Game";
import { GameRating } from "@/models/game_rating";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useLocalSearchParams } from "expo-router";
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { showMessage } from "react-native-flash-message";

export default function GameDetailsScreen() {
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [gameDetails, setGameDetails] = useState<GameDetails | null>(null);
  const colors = useColors();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingStars, setEditingStars] = useState(0);
  const [editingComment, setEditingComment] = useState("");

  const [createReviewStars, setCreateReviewStars] = useState(0);
  const [createReviewComment, setCreateReviewComment] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const { user } = useContext(UserContext);
  const userId = useMemo(
    () =>
      [
        (user as any)?.profile?.user_id,
        (user as any)?.user_id,
        (user as any)?.uid,
        (user as any)?.profile?.userId,
        (user as any)?.id,
        (user as any)?.profile?.id,
      ].find((v) => typeof v === "string" && v.length >= 20) as
        | string
        | undefined,
    [user]
  );

  const { favorites, add, remove, refetch, addPending, removing } =
    useFavorites(userId);

  const gameId = useMemo(
    () =>
      typeof gameDetails?.id === "number" && Number.isFinite(gameDetails.id)
        ? gameDetails.id
        : NaN,
    [gameDetails?.id]
  );

  const isFav = useMemo(
    () =>
      Number.isFinite(gameId) &&
      favorites.some((f: any) => Number(f.game_id) === gameId),
    [favorites, gameId]
  );

  const onToggleFavorite = async () => {
    if (!userId) {
      showMessage({
        message: "Please sign in first",
        type: "danger",
        position: "bottom",
      });
      return;
    }
    if (!Number.isFinite(gameId)) {
      showMessage({
        message: "Invalid game id",
        type: "danger",
        position: "bottom",
      });
      return;
    }

    try {
      if (isFav) {
        await remove(gameId);
        await refetch();
        showMessage({
          message: "Removed from Favorites",
          type: "success",
          position: "bottom",
        });
      } else {
        await add(gameId);
        await refetch();
        showMessage({
          message: "Added to Favorites",
          type: "success",
          position: "bottom",
        });
      }
    } catch (e: any) {
      showMessage({
        message: "Action failed",
        description: e?.message || "Failed to update favorites",
        type: "danger",
        position: "bottom",
      });
    }
  };

  const {
    ratings,
    loading: ratingsLoading,
    error: ratingsError,
  } = useGameRatings(Number.isFinite(gameId) ? gameId : undefined);

  const averageRating =
    ratings.length > 0
      ? ratings.reduce((sum, r) => sum + (r.star_rate ?? 0), 0) / ratings.length
      : 0;

  const { mutateAsync: editRatingMutation, isPending: editingRating } =
    useEditRating(Number.isFinite(gameId) ? gameId : undefined);

  const { mutateAsync: createRatingMutation, isPending: creatingRating } =
    useCreateRating(Number.isFinite(gameId) ? gameId : undefined);

  const { mutateAsync: deleteRatingMutation, isPending: deletingRating } =
    useDeleteRating(Number.isFinite(gameId) ? gameId : undefined);

  const startEdit = (r: GameRating) => {
    setEditingId(r.id);
    setEditingStars(r.star_rate ?? 0);
    setEditingComment(r.comment ?? "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingStars(0);
    setEditingComment("");
  };

  const cancelCreateReview = () => {
    setCreateReviewStars(0);
    setCreateReviewComment("");
  };

  const handleSaveCreate = async () => {
    try {
      await createRatingMutation({
        gameId: gameId,
        userId: userId as string,
        rating: createReviewStars,
        comment: createReviewComment,
      });

      showMessage({
        message: "Rating uploaded",
        type: "success",
        position: "bottom",
      });
      cancelCreateReview();
    } catch (e: any) {
      console.log("edit rating error", e);
      showMessage({
        message: "Failed to create rating",
        description: e?.message,
        type: "danger",
        position: "bottom",
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editingId || !userId) {
      showMessage({
        message: "Cannot edit this rating",
        description: "Missing user or rating id",
        type: "danger",
        position: "bottom",
      });
      return;
    }

    try {
      await editRatingMutation({
        ratingId: editingId,
        userId: userId as string,
        rating: editingStars,
        comment: editingComment,
      });

      showMessage({
        message: "Rating updated",
        type: "success",
        position: "bottom",
      });

      cancelEdit();
    } catch (e: any) {
      console.log("edit rating error", e);
      showMessage({
        message: "Failed to update rating",
        description: e?.message,
        type: "danger",
        position: "bottom",
      });
    }
  };

  const handleDeleteRating = async (ratingId: number) => {
  if (confirmDeleteId !== ratingId) {
    setConfirmDeleteId(ratingId);

    showMessage({
      message: "Tap again to confirm delete",
      type: "warning",
      position: "bottom",
      duration: 3000,
    });

    setTimeout(() => {
      setConfirmDeleteId(null);
    }, 3000);

    return;
  }

  try {
    await deleteRatingMutation({
      ratingId,
      userId: userId as string,
    });

    showMessage({
      message: "Rating deleted",
      type: "success",
      position: "bottom",
    });

    setConfirmDeleteId(null);
  } catch (e: any) {
    showMessage({
      message: "Failed to delete rating",
      description: e?.message,
      type: "danger",
      position: "bottom",
    });
  }
};


  const memoHtml = useMemo(
    () => gameDetails?.description ?? "",
    [gameDetails?.id]
  );

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      (async () => {
        try {
          await refetch();
        } catch {}
      })();
    }, [refetch, userId])
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      title: gameDetails?.name || "Game",
      headerBackTitle: "Games",
      headerStyle: { backgroundColor: colors.background },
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
        if (isMounted) setGameDetails(response);
      } catch {
        if (isMounted) setErrorText("Failed to load game details");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (id) run();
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
  ].filter(Boolean) as string[];

  return (
    <SafeScreen
      style={{ paddingHorizontal: 0 }}
      edges={["left", "right", "bottom"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces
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

          {memoHtml ? <GameDescription html={memoHtml} /> : null}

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
            <ThemedText type="subtitle">Write a review</ThemedText>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 4,
              }}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setCreateReviewStars(star)}
                >
                  <Ionicons
                    name={star <= createReviewStars ? "star" : "star-outline"}
                    size={20}
                    color={colors.primary}
                    style={{ marginRight: 4 }}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={{
                marginTop: 8,
                padding: 10,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.borderColor,
                backgroundColor: colors.text,
              }}
              value={createReviewComment}
              onChangeText={setCreateReviewComment}
              placeholder="Write your review here"
              placeholderTextColor={colors.text}
              multiline
            />

            <View
              style={{
                flexDirection: "row",
                marginTop: 10,
                justifyContent: "flex-end",
              }}
            >
              <Button
                title="Cancel"
                variant="outlined"
                size="md"
                onPress={cancelCreateReview}
                style={{
                  borderColor: colors.error,
                  minWidth: 90,
                }}
              />
              <View style={{ width: 8 }} />
              <Button
                title={creatingRating ? "Uploading Rate..." : "Rate"}
                size="md"
                onPress={handleSaveCreate}
                disabled={creatingRating}
                style={{ minWidth: 90 }}
              />
            </View>
          </View>

          <View style={styles.section}>
            <ThemedText type="subtitle">User Ratings</ThemedText>
            {ratingsLoading && (
              <View
                style={{
                  marginTop: 8,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <ActivityIndicator />
                <ThemedText style={{ marginLeft: 8 }}>
                  Loading ratings…
                </ThemedText>
              </View>
            )}

            {ratingsError && (
              <ThemedText
                style={{ marginTop: 8, color: colors.error, fontSize: 14 }}
              >
                Failed to load ratings
              </ThemedText>
            )}

            {!ratingsLoading && !ratingsError && (
              <View
                style={{
                  marginTop: 8,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Ionicons name="star" size={16} color={colors.primary} />
                <ThemedText style={{ marginLeft: 6 }}>
                  {ratings.length > 0
                    ? `${averageRating.toFixed(1)} / 5`
                    : "No ratings yet"}
                </ThemedText>
                <ThemedText style={{ marginLeft: 10, opacity: 0.7 }}>
                  ({ratings.length} ratings)
                </ThemedText>
              </View>
            )}

            {!ratingsLoading &&
              !ratingsError &&
              ratings.map((r) => {
                const isOwner =
                  !!userId && String(r.user_id) === String(userId);
                const isEditing = editingId === r.id;

                return (
                  <View
                    key={r.id}
                    style={{
                      marginTop: 8,
                      padding: 12,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.borderColor,
                      backgroundColor: colors.surfaceBorder,
                    }}
                  >
                    {isEditing ? (
                      <>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginTop: 4,
                          }}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity
                              key={star}
                              onPress={() => setEditingStars(star)}
                            >
                              <Ionicons
                                name={
                                  star <= editingStars ? "star" : "star-outline"
                                }
                                size={20}
                                color={colors.primary}
                                style={{ marginRight: 4 }}
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                        <TextInput
                          style={{
                            marginTop: 8,
                            padding: 10,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: colors.borderColor,
                            backgroundColor: colors.text,
                          }}
                          value={editingComment}
                          onChangeText={setEditingComment}
                          placeholder="Update your comment"
                          placeholderTextColor={colors.text}
                          multiline
                        />

                        <View
                          style={{
                            flexDirection: "row",
                            marginTop: 10,
                            justifyContent: "flex-end",
                          }}
                        >
                          <Button
                            title="Cancel"
                            variant="outlined"
                            size="md"
                            onPress={cancelEdit}
                            disabled={editingRating}
                            style={{
                              borderColor: colors.error,
                              minWidth: 90,
                            }}
                          />
                          <View style={{ width: 8 }} />
                          <Button
                            title={editingRating ? "Saving..." : "Save"}
                            size="md"
                            onPress={handleSaveEdit}
                            disabled={editingRating}
                            style={{ minWidth: 90 }}
                          />
                        </View>
                      </>
                    ) : (
                      <>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "flex-start",
                            marginTop: 4,
                          }}
                        >
                          <ThemedText style={{ marginTop: 4 }}>
                            {r.user!.profile!.username || "Anonymous"}
                          </ThemedText>
                        </View>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginTop: 4,
                          }}
                        >
                          <Ionicons
                            name="star"
                            size={16}
                            color={colors.primary}
                          />
                          <ThemedText style={{ marginLeft: 4 }}>
                            {r.star_rate} / 5
                          </ThemedText>
                        </View>

                        {r.comment ? (
                          <ThemedText style={{ marginTop: 4 }}>
                            {r.comment}
                          </ThemedText>
                        ) : null}

                        {isOwner && (
                          <View
                            style={{
                              flexDirection: "row",
                              justifyContent: "flex-end",
                              marginTop: 8,
                              gap: 20,
                            }}
                          >
                            <TouchableOpacity onPress={() => startEdit(r)}>
                              <ThemedText style={{ color: colors.primary }}>
                                Edit rating
                              </ThemedText>
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() => handleDeleteRating(r.id)}
                              disabled={deletingRating}
                            >
                              <ThemedText
                                style={{
                                  color:
                                    confirmDeleteId === r.id ? colors.primary : colors.error,
                                  fontWeight: confirmDeleteId === r.id ? "700" : "500",
                                }}
                              >
                                {confirmDeleteId === r.id
                                  ? "Tap to confirm"
                                  : deletingRating
                                  ? "Deleting..."
                                  : "Delete"}
                              </ThemedText>
                            </TouchableOpacity>
                          </View>
                        )}
                      </>
                    )}
                  </View>
                );
              })}
          </View>

          <View style={styles.section}>
            <Button
              title={isFav ? "Remove from Favorites" : "Add to Favorite"}
              size="lg"
              variant="solid"
              onPress={onToggleFavorite}
              disabled={addPending || removing || !Number.isFinite(gameId)}
              loading={addPending || removing}
              style={
                isFav
                  ? {
                      backgroundColor: colors.error,
                      borderColor: colors.error,
                    }
                  : undefined
              }
            />
          </View>

          {gameDetails.website ? (
            <View style={styles.section}>
              <Button
                title="Visit Official Website"
                size="lg"
                onPress={() => Linking.openURL(gameDetails.website!)}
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
                onPress={() =>
                  Linking.openURL(gameDetails.reddit_url as string)
                }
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
  tbaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
});
