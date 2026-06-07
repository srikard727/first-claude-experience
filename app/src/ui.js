import React from "react";
import { Pressable, Text, View } from "react-native";
import { COLORS, MONO } from "./theme";

// A chunky, beveled 8-bit button.
export function RetroButton({ label, onPress, color = COLORS.neon, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: COLORS.panel,
          borderColor: color,
          borderWidth: 3,
          paddingVertical: 12,
          paddingHorizontal: 20,
          marginVertical: 6,
          minWidth: 200,
          alignItems: "center",
          // pressing pushes the button down-right like a real arcade key
          transform: pressed ? [{ translateX: 2 }, { translateY: 2 }] : [],
          shadowColor: color,
          shadowOffset: { width: pressed ? 0 : 4, height: pressed ? 0 : 4 },
          shadowOpacity: 1,
          shadowRadius: 0,
        },
        style,
      ]}
    >
      <Text
        style={{
          color,
          fontFamily: MONO,
          fontSize: 16,
          fontWeight: "bold",
          letterSpacing: 2,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// Pixel-styled heading text with a hard offset shadow.
export function PixelText({ children, size = 16, color = COLORS.ink, shadow = COLORS.neon2, style }) {
  return (
    <Text
      style={[
        {
          color,
          fontFamily: MONO,
          fontSize: size,
          fontWeight: "bold",
          letterSpacing: 2,
          textShadowColor: shadow,
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Divider() {
  return <View style={{ height: 2, alignSelf: "stretch", backgroundColor: COLORS.dim, opacity: 0.3, marginVertical: 12 }} />;
}
