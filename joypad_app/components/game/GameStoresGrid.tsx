import { ThemedText } from "@/components/ThemedText";
import { useAssets } from "expo-asset";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import { SvgUri } from "react-native-svg";

export type GameStore = {
  name: string;
  game_url?: string;
};

export type GameStoresGridProps = {
  stores: GameStore[];
};

export default function GameStoresGrid({ stores }: GameStoresGridProps) {
  const storesList = Array.isArray(stores) ? stores : [];

  const storeAssetMap: Record<string, number> = {
    Steam: require("@/assets/icons/steam.svg"),
    "Xbox Store": require("@/assets/icons/xbox.svg"),
    "PlayStation Store": require("@/assets/icons/psn.svg"),
    "Nintendo Store": require("@/assets/icons/nintendo.svg"),
    GOG: require("@/assets/icons/gog.svg"),
    "Epic Games": require("@/assets/icons/epic-games.svg"),
  };

  const recognizedStores = storesList.filter((store) =>
    Boolean(storeAssetMap[store.name])
  );

  const assetModulesForRender = recognizedStores.map(
    (store) => storeAssetMap[store.name]
  );

  const [loadedAssets] = useAssets(assetModulesForRender);

  if (recognizedStores.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Available On
      </ThemedText>
      <View style={styles.storesContainer}>
        {recognizedStores.map((store, index) => {
          const asset = loadedAssets ? loadedAssets[index] : undefined;

          if (!asset) return null;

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
              <SvgUri
                width={50}
                height={50}
                uri={asset.localUri || asset.uri}
              />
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
