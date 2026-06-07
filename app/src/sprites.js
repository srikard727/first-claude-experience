import { COLORS } from "./theme";

// Each sprite is a grid of palette indices. 0 = transparent.

// Rocket, nose pointing right; exhaust nozzle (2) at the left where the flame attaches.
export const ROCKET = {
  palette: {
    1: "#e9eefc", // hull
    2: "#7a8194", // nozzle / shadow
    3: COLORS.neon, // window
    4: "#ff4d5e", // fins
    5: "#ff8c1a", // nose
  },
  data: [
    [0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 4, 4, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 4, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 3, 3, 1, 1, 1, 1, 1, 5],
    [2, 2, 1, 1, 1, 3, 3, 1, 1, 1, 1, 1, 5],
    [0, 0, 1, 1, 1, 3, 3, 1, 1, 1, 1, 1, 5],
    [0, 0, 0, 4, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 4, 4, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
};

// Thruster flame, tip pointing left.
export const FLAME = {
  palette: {
    1: "#ffe14d", // yellow
    2: "#ff8c1a", // orange
    3: "#ff3b1f", // red
  },
  data: [
    [0, 0, 0, 2, 1],
    [0, 3, 2, 1, 1],
    [3, 2, 1, 1, 1],
    [0, 3, 2, 1, 1],
    [0, 0, 0, 2, 1],
  ],
};

// Collectible bonus star.
export const STAR = {
  palette: {
    1: "#fff09a",
    2: COLORS.gold,
  },
  data: [
    [0, 0, 0, 1, 0, 0, 0],
    [0, 0, 1, 2, 1, 0, 0],
    [0, 1, 2, 2, 2, 1, 0],
    [1, 2, 2, 2, 2, 2, 1],
    [0, 1, 2, 2, 2, 1, 0],
    [0, 0, 1, 2, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
  ],
};
