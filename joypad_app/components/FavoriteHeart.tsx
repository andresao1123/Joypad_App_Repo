import { UserContext } from "@/contexts/userContext";
import useFavorites from "@/hooks/api/useFavorites";
import { Ionicons } from "@expo/vector-icons";
import React, { useContext, useMemo } from "react";
import { ActivityIndicator, Pressable } from "react-native";
import { showMessage } from "react-native-flash-message";

type Props = {
  game: { id: number | string; name?: string };
  size?: number;
  hitSlop?: number;
  onError?: (msg: string) => void;
};

export default function FavoriteHeart({ game, size = 20, hitSlop = 10, onError }: Props) {
  const { user } = useContext(UserContext);
  const { favorites, add, remove, addPending, removing } = useFavorites(user?.id);

  const isFav = useMemo(
    () => favorites.some((f) => String(f.game_id) === String(game.id)),
    [favorites, game.id]
  );
  const busy = addPending || removing;

  const onToggle = async () => {
  try {
    if (isFav) {
      await remove(game.id);
      showMessage({
        message: "Removed from Favorites",
        type: "success",
        position: "bottom",
      });
    } else {
      await add(game.id);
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
    onError?.(e?.message || "Something went wrong");
  }
};
  return (
    <Pressable
      onPress={onToggle}
      disabled={busy}
      hitSlop={hitSlop}
      style={{ padding: 6, opacity: busy ? 0.5 : 1 }}
      accessibilityRole="button"
      accessibilityLabel={isFav ? "Remove from favorites" : "Add to favorites"}
    >
      {busy ? <ActivityIndicator size="small" /> : <Ionicons name={isFav ? "heart" : "heart-outline"} size={size} />}
    </Pressable>
  );
}
