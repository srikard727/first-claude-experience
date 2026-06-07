import { Platform } from "react-native";

// Where the leaderboard backend lives.
//
// - Web / iOS simulator: localhost works out of the box.
// - Android emulator: 10.0.2.2 is the host machine's localhost.
// - Physical phone (Expo Go): set EXPO_PUBLIC_API_URL to your computer's LAN IP,
//   e.g. EXPO_PUBLIC_API_URL=http://192.168.1.20:4000 npm start
const fallback =
  Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://localhost:4000";

export const API_URL = process.env.EXPO_PUBLIC_API_URL || fallback;
