import useColors from "@/hooks/useColors";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { StyleSheet, Text } from "react-native";
import Animated, {
  SlideInDown,
  SlideOutDown,
  useAnimatedKeyboard,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

type ToastType = "info" | "error" | "success";

interface ToastState {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextShape {
  show: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextShape | undefined>(undefined);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");

  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  const [queue, setQueue] = useState<ToastState[]>([]);

  const keyboard = useAnimatedKeyboard();

  const animatedContainerStyle = useAnimatedStyle(() => {
    const keyboardHeight = keyboard.height.value;

    return {
      bottom: withTiming(20 + keyboardHeight, { duration: 180 }),
    };
  });

  const show = useCallback((message: string, type: ToastType = "info") => {
    setQueue((q) => [...q, { id: Date.now(), message, type }]);
    setTimeout(() => {
      setQueue((q) => q.slice(1));
    }, 2500);
  }, []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Animated.View
        pointerEvents="box-none"
        style={[styles.container, animatedContainerStyle]}
      >
        {queue.map((t) => {
          const backgroundColor =
            t.type === "error"
              ? colors.error
              : t.type === "success"
              ? colors.success
              : colors.secondary;
          return (
            <Animated.View
              key={t.id}
              entering={SlideInDown.duration(180)}
              exiting={SlideOutDown.duration(180)}
              style={[styles.toast, { backgroundColor }]}
            >
              <Text style={[styles.text, { color: colors.text }]}>
                {t.message}
              </Text>
            </Animated.View>
          );
        })}
      </Animated.View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  toast: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
  },
});
