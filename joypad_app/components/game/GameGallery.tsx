import { ThemedText } from "@/components/ThemedText";
import useColors from "@/hooks/useColors";
import { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

const { width: screenWidth } = Dimensions.get("window");

export type GameGalleryProps = {
  imageUrls: string[];
};

export default function GameGallery({ imageUrls }: GameGalleryProps) {
  const colors = useColors();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const hasMultipleImages = imageUrls.length > 1;

  const panResponderRef = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (event, gestureState) => {
        const swipeThreshold = 50;
        const swipeVelocityThreshold = 0.5;

        if (
          Math.abs(gestureState.vx) > swipeVelocityThreshold ||
          Math.abs(gestureState.dx) > swipeThreshold
        ) {
          if (gestureState.dx > 0) {
            setCurrentImageIndex((previousIndex) =>
              previousIndex === 0
                ? imageUrls.length > 1
                  ? 1
                  : 0
                : previousIndex - 1
            );
          } else if (gestureState.dx < 0) {
            setCurrentImageIndex((previousIndex) => {
              const imageCount = imageUrls.length;
              return previousIndex === imageCount - 1 ? 0 : previousIndex + 1;
            });
          }
        }
      },
    })
  ).current;

  if (imageUrls.length === 0) return null;

  return (
    <View style={styles.galleryContainer} {...panResponderRef.panHandlers}>
      <Image
        source={{ uri: imageUrls[currentImageIndex] }}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <View
        style={[styles.paginationOverlay, { backgroundColor: colors.overlay }]}
      >
        <View style={styles.paginationDots}>
          {imageUrls.map((_, index) => (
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
            {currentImageIndex + 1}/{imageUrls.length}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
