import useColors from "@/hooks/useColors";
import { BlurView } from "expo-blur";
import React, { ReactNode, useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxHeightPercent?: number;
}

export default function BottomSheet({
  visible,
  onClose,
  children,
  maxHeightPercent = 0.6,
}: BottomSheetProps) {
  const colors = useColors();
  const translateY = useRef(new Animated.Value(300)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 300,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 160,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const containerStyle = useMemo(
    () => [{ transform: [{ translateY }] }],
    [translateY]
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Animated.View style={{ flex: 1, opacity: backdropOpacity }}>
            <BlurView
              tint="systemChromeMaterialDark"
              intensity={35}
              style={{ flex: 1 }}
            />
          </Animated.View>
        </Pressable>

        <Animated.View
          style={[
            styles.sheet,
            containerStyle,
            {
              backgroundColor: colors.background,
              maxHeight: `${maxHeightPercent * 100}%`,
            },
          ]}
        >
          <View
            style={{
              width: 44,
              height: 5,
              borderRadius: 3,
              alignSelf: "center",
              marginVertical: 8,
              backgroundColor: colors.tertiary,
              opacity: 0.6,
            }}
          />

          <View style={styles.content}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
