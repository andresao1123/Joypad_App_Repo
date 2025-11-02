import SafeScreen from "@/components/SafeScreen";
import { ThemedText } from "@/components/ThemedText";
import { UserContext } from "@/contexts/userContext";
import useFavorites from "@/hooks/api/useFavorites";
import useColors from "@/hooks/useColors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useContext } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { showMessage } from "react-native-flash-message";

export default function FavoritesScreen() {
  const { user } = useContext(UserContext);
  const { favorites, loading, remove } = useFavorites(user?.id);
  const colors = useColors();
  const styles = styleCSS(colors);

  const handleRemove = async (gameId: number) => {
    try {
      await remove(gameId);
      showMessage({ message: "Removed from favorites", type: "success", position: "bottom" });
    } catch (e: any) {
      showMessage({
        message: "Action failed",
        description: e?.message || "Can't remove favorite",
        type: "danger",
        position: "bottom",
      });
    }
  };

  if (loading)
    return (
      <SafeScreen style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      </SafeScreen>
    );

  return (
    <SafeScreen style={styles.container} edges={["left","right","bottom"]}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listBox}
        ItemSeparatorComponent={() => <View style={styles.space} />}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.secondary, borderColor: colors.borderColor },
            ]}
          >
            <Pressable
              style={({ pressed }) => [
                styles.cardPress,
                { opacity: pressed ? 0.95 : 1 },
              ]}
              onPress={() => router.push(`/game/${item.game_id}`)}
            >
              <Image source={{ uri: item.game_logo_url }} style={styles.thumb} />
              <View style={styles.info}>
                <ThemedText style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                  {item.game_name}
                </ThemedText>
                <ThemedText style={[styles.sub, { color: colors.text }]}>
                  Tap to open
                </ThemedText>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.btn,
                { backgroundColor: pressed ? `${colors.text}55` : "transparent", borderColor: colors.borderColor },
              ]}
              onPress={() => handleRemove(Number(item.game_id))}
            >
              <Ionicons name="trash-outline" size={18} color={colors.text} />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <ThemedText style={[styles.empty, { color: colors.text }]}>
            Empty List.
          </ThemedText>
        }
      />
    </SafeScreen>
  );
}

const styleCSS = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listBox: {
      padding: 8,
      paddingBottom: 24,
    },
    space: {
      height: 12,
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 14,
      borderWidth: 1,
      padding: 10,
      gap: 12,
      position: "relative",
    },
    cardPress: {
      flexDirection: "row",
      flex: 1,
      gap: 12,
      alignItems: "center",
    },
    thumb: {
      width: 80,
      height: 50,
      borderRadius: 8,
      resizeMode: "cover",
    },
    info: {
      flex: 1,
    },
    title: {
      fontSize: 16,
      fontWeight: "600",
    },
    sub: {
      fontSize: 12,
      opacity: 0.6,
    },
    btn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    empty: {
      textAlign: "center",
      opacity: 0.7,
      marginTop: 24,
    },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  });
