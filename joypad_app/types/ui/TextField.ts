import React from "react";
import { TextInput, TextInputProps, ViewStyle } from "react-native";

export type TextFieldSize = "sm" | "md" | "lg";

export type TextFieldAccessoryProps = {
  isFocused: boolean;
  hasError: boolean;
  isSecure?: boolean;
  toggleSecure?: () => void;
};

export interface TextFieldProps
  extends Omit<TextInputProps, "onChange" | "onChangeText"> {
  label?: string;
  errorText?: string | null;
  initialSecureEntry?: boolean;
  size?: TextFieldSize;
  containerStyle?: ViewStyle;
  onChangeText?: (value: string) => void;
  onInvalid?: () => void;
  inputRef?:
    | React.RefObject<TextInput | null>
    | React.MutableRefObject<TextInput | null>;
  shakeSignal?: number;
  renderStartAccessory?: (props: TextFieldAccessoryProps) => React.ReactNode;
  renderEndAccessory?: (props: TextFieldAccessoryProps) => React.ReactNode;
}
