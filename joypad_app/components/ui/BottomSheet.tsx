import useColors from "@/hooks/useColors";
import { BlurView } from "expo-blur";
import React, { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxHeightPercent?: number;
  dismissible?: boolean;
}

export default function BottomSheet({
  visible,
  onClose,
  children,
  maxHeightPercent = 0.6,
  dismissible = true,
}: BottomSheetProps) {
  const colors = useColors();
  const screenHeight = Dimensions.get("window").height;
  const [isMounted, setIsMounted] = useState(visible);
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const keyboardVerticalOffset = useMemo(
    () => (Platform.OS === "ios" ? 32 : 0),
    []
  );

  useEffect(() => {
    if (visible) {
      setIsMounted(true);

      dragY.setValue(0);
      translateY.setValue(screenHeight);

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: screenHeight,
          duration: 220,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsMounted(false);
        translateY.setValue(screenHeight);
        dragY.setValue(0);
      });
    }
  }, [visible, screenHeight, translateY, backdropOpacity, dragY]);

  const panResponder = useMemo(() => {
    if (!dismissible) {
      return null;
    }

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState) => {
        const isVertical =
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
        return isVertical;
      },
      onPanResponderMove: Animated.event([null, { dy: dragY }], {
        useNativeDriver: true,
      }),
      onPanResponderRelease: (_evt, gestureState) => {
        const dragDistance = gestureState.dy;
        const dragVelocity = gestureState.vy;

        if (dragDistance > screenHeight * 0.12 || dragVelocity > 0.7) {
          onClose();
        } else {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 0,
            speed: 20,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 0,
          speed: 20,
        }).start();
      },
    });
  }, [dismissible, dragY, onClose, screenHeight]);

  const containerStyle = useMemo(
    () => [{ transform: [{ translateY: Animated.add(translateY, dragY) }] }],
    [translateY, dragY]
  );

  const handleBackdropPress = () => {
    if (!dismissible) {
      return;
    }

    onClose();
  };

  let panHandlers: Record<string, unknown> = {};

  if (panResponder) {
    panHandlers = panResponder.panHandlers;
  }

  const handleRequestClose = () => {
    if (!dismissible) {
      return;
    }

    onClose();
  };

  return (
    <Modal
      visible={isMounted}
      transparent
      animationType="none"
      onRequestClose={handleRequestClose}
    >
      <KeyboardAvoidingView
        style={styles.wrapper}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <Pressable style={styles.backdrop} onPress={handleBackdropPress}>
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
              maxHeight: screenHeight * maxHeightPercent,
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
            {...panHandlers}
          />

          <View style={styles.content}>{children}</View>
        </Animated.View>
      </KeyboardAvoidingView>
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
