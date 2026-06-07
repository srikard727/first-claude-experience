import { Platform } from "react-native";

// A tight retro palette — deep space + neon.
export const COLORS = {
  bg: "#0b0420",
  bgDeep: "#06021a",
  panel: "#1a0b3b",
  ink: "#ffffff",
  dim: "#9b8bd6",
  neon: "#3df5ff", // cyan
  neon2: "#ff3df0", // magenta
  gold: "#ffd23d",
  green: "#39ff88",
  red: "#ff4d5e",
  shadow: "#000000",
};

// A chunky monospace gives text a believable 8-bit feel without bundling a font.
export const MONO = Platform.select({
  ios: "Courier",
  android: "monospace",
  default: "ui-monospace, Menlo, Consolas, monospace",
});
