import useColors from "@/hooks/useColors";
import { TextFieldProps } from "@/types/ui/TextField";
import React, { useMemo, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

export default function TextField({
  label,
  errorText,
  initialSecureEntry,
  size = "md",
  containerStyle,
  onChangeText,
  onInvalid,
  value,
  inputRef,
  shakeSignal,
  renderStartAccessory,
  renderEndAccessory,
  ...rest
}: TextFieldProps) {
  const colors = useColors();
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(!!initialSecureEntry);
  const localInputRef = useRef<TextInput | null>(null);

  const sizeStyle = useMemo(() => {
    if (size === "sm") return styles.sizeSm;
    if (size === "lg") return styles.sizeLg;

    return styles.sizeMd;
  }, [size]);

  const borderColor = errorText
    ? colors.error
    : isFocused
    ? colors.primary
    : colors.tertiary;

  const handleToggleSecure = () => {
    if (typeof initialSecureEntry === "boolean") {
      setIsSecure((isCurrentlySecure) => !isCurrentlySecure);
    }
  };

  const handleEndEditing = () => {
    if (errorText && onInvalid) {
      onInvalid();
    }
  };

  return (
    <View style={containerStyle}>
      {label ? (
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      ) : null}

      <View
        style={[
          styles.field,
          sizeStyle,
          { borderColor, backgroundColor: colors.background },
          !errorText && styles.errorSpace, // Reserve space for error to prevent UI shifting
        ]}
      >
        {renderStartAccessory
          ? renderStartAccessory({
              isFocused,
              hasError: !!errorText,
              isSecure,
              toggleSecure:
                typeof initialSecureEntry === "boolean"
                  ? handleToggleSecure
                  : undefined,
            })
          : null}

        <TextInput
          ref={inputRef || localInputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor={colors.tertiary}
          secureTextEntry={
            typeof initialSecureEntry === "boolean"
              ? isSecure
              : rest.secureTextEntry
          }
          style={[styles.input, { color: colors.text }]}
          onEndEditing={handleEndEditing}
          {...rest}
        />

        {renderEndAccessory
          ? renderEndAccessory({
              isFocused,
              hasError: !!errorText,
              isSecure,
              toggleSecure:
                typeof initialSecureEntry === "boolean"
                  ? handleToggleSecure
                  : undefined,
            })
          : null}
      </View>

      {errorText ? (
        <Text style={[styles.errorText, { color: colors.error }]}>
          {errorText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  field: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
  },
  errorText: {
    marginTop: 6,
    marginLeft: 6,
    fontSize: 13,
  },
  sizeSm: {
    paddingVertical: 6,
  },
  sizeMd: {
    paddingVertical: 8,
  },
  sizeLg: {
    paddingVertical: 10,
  },
  errorSpace: {
    marginBottom: 22,
  },
});
