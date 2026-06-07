import React from "react";
import { View } from "react-native";

// Renders a 2D grid of color indices as crisp pixel blocks.
//
// `data` is an array of rows; each row is an array of indices into `palette`.
// Index 0 is always transparent. The whole thing is memoized so a sprite that
// only moves around the screen never re-renders its internal pixels.
function PixelSprite({ data, palette, pixel = 4, style }) {
  const cols = data[0]?.length ?? 0;
  const rows = data.length;

  return (
    <View
      style={[{ width: cols * pixel, height: rows * pixel }, style]}
      pointerEvents="none"
    >
      {data.map((row, y) =>
        row.map((cell, x) =>
          cell === 0 ? null : (
            <View
              key={`${x}-${y}`}
              style={{
                position: "absolute",
                left: x * pixel,
                top: y * pixel,
                width: pixel,
                height: pixel,
                backgroundColor: palette[cell],
              }}
            />
          )
        )
      )}
    </View>
  );
}

export default React.memo(PixelSprite);
