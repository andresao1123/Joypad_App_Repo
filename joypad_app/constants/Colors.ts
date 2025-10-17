/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";

const primary = "#f8f32b";
const secondary = "#2b2d42";
const tertiary = "#8d99ae";

const error = "#ff6b6b";
const success = "#4C903C";

export const Colors = {
  light: {
    primary,
    secondary,
    tertiary,

    error,
    success,

    text: "#fff",
    background: "#000",
    tint: tintColorLight,
    label: "#777",
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    avaPlaceholder: "#6B7280",
    borderColor: "#e5e7eb",
    avaBorderColor: "#1F2937",
    avaText: "#9CA3AF",

    surface: "#111827",
    surfaceBorder: "#1F2937",
    textMuted: "#6B7280",
    textSecondary: "#E5E7EB",
    iconSubtle: "#9CA3AF",
    onPrimary: "#111827",
    dangerBg: "#1B1111",
    dangerBorder: "#7F1D1D",
    dangerText: "#FEE2E2",
    labelMuted: "#9CA3AF",
    overlay: "#0000007F",
  },
  dark: {
    primary,
    secondary,
    tertiary,

    error,
    success,
    borderColor: "#e5e7eb",
    text: "#fff",
    background: "#000",
    btnBackgroundColor: "#2d2c2cff",
    tint: tintColorDark,
    label: "#777",
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,

    avaPlaceholder: "#6B7280",
    avaBorderColor: "#1F2937",
    avaText: "#9CA3AF",

    surface: "#111827",
    surfaceBorder: "#1F2937",
    textMuted: "#6B7280",
    textSecondary: "#E5E7EB",
    iconSubtle: "#9CA3AF",
    onPrimary: "#111827",
    dangerBg: "#1B1111",
    dangerBorder: "#7F1D1D",
    dangerText: "#FEE2E2",
    labelMuted: "#9CA3AF",
    overlay: "#0000007F",
  },
};
