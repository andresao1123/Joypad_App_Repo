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

    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
  },
  dark: {
    primary,
    secondary,
    tertiary,

    error,
    success,

    text: "#fff",
    background: "#151718",
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
  },
};
