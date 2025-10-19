import { ThemedText } from "@/components/ThemedText";
import { Linking, Pressable, StyleSheet, View } from "react-native";

import SteamLogo from "@/assets/icons/steam.svg";
import XboxLogo from "@/assets/icons/xbox.svg";
import PSNLogo from "@/assets/icons/psn.svg";
import NintendoLogo from "@/assets/icons/nintendo.svg";
import GOGLogo from "@/assets/icons/gog.svg";
import EpicGamesLogo from "@/assets/icons/epic-games.svg";

export type GameStore = {
  name: string;
  game_url?: string;
};

export type GameStoresGridProps = {
  stores: GameStore[];
};

export default function GameStoresGrid({ stores }: GameStoresGridProps) {
  const storesList = Array.isArray(stores) ? stores : [];

  const storeComponentMap: Record<string, React.FC<{ width: number; height: number }>> = {
    Steam: SteamLogo,
    "Xbox Store": XboxLogo,
    "PlayStation Store": PSNLogo,
    "Nintendo Store": NintendoLogo,
    GOG: GOGLogo,
    "Epic Games": EpicGamesLogo,
  };

  const recognizedStores = storesList.filter((store) =>
    Boolean(storeComponentMap[store.name])
  );

  if (recognizedStores.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Available On
      </ThemedText>
      <View style={styles.storesContainer}>
        {recognizedStores.map((store, index) => {
          const StoreIcon = storeComponentMap[store.name];

          if (!StoreIcon) return null;

          return (
            <Pressable
              key={`${store.name}-${index}`}
              onPress={() => {
                if (store.game_url) {
                  Linking.openURL(store.game_url);
                }
              }}
              style={styles.storeButton}
              hitSlop={8}
            >
              <StoreIcon width={50} height={50} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  storesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  storeButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
