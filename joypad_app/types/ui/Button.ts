import { ViewStyle } from "react-native";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonVariant = "solid" | "outlined";

export interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
  style?: ViewStyle;
  accessibilityLabel?: string;
}
