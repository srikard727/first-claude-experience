import React, { useState } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import GameScreen from "./src/GameScreen";
import Leaderboard from "./src/Leaderboard";
import PixelSprite from "./src/PixelSprite";
import { ROCKET } from "./src/sprites";
import { submitScore } from "./src/api";
import { COLORS, MONO } from "./src/theme";
import { PixelText, RetroButton, Divider } from "./src/ui";

export default function App() {
  const [screen, setScreen] = useState("menu");
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [lastScore, setLastScore] = useState(0);
  const [best, setBest] = useState(0); // best of this session
  const [myName, setMyName] = useState("");

  const handleGameOver = (score) => {
    setLastScore(score);
    if (score > best) setBest(score);
    setScreen("gameover");
  };

  return (
    <PhoneFrame>
      <StatusBar style="light" />
      <View
        style={{ flex: 1, backgroundColor: COLORS.bg, overflow: "hidden" }}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setDims({ w: width, h: height });
        }}
      >
        {screen === "menu" && (
          <Menu
            best={best}
            onPlay={() => setScreen("play")}
            onLeaderboard={() => setScreen("leaderboard")}
          />
        )}

        {screen === "play" && (
          <GameScreen width={dims.w} height={dims.h} onGameOver={handleGameOver} />
        )}

        {screen === "gameover" && (
          <GameOver
            score={lastScore}
            best={best}
            isBest={lastScore >= best && lastScore > 0}
            name={myName}
            setName={setMyName}
            onRetry={() => setScreen("play")}
            onMenu={() => setScreen("menu")}
            onSubmitted={() => setScreen("leaderboard")}
          />
        )}

        {screen === "leaderboard" && (
          <Leaderboard
            highlightName={myName.toUpperCase()}
            onBack={() => setScreen("menu")}
          />
        )}
      </View>
    </PhoneFrame>
  );
}

// --- Menu ----------------------------------------------------------------

function Menu({ best, onPlay, onLeaderboard }) {
  return (
    <View style={center}>
      <PixelSprite {...ROCKET} pixel={10} style={{ marginBottom: 24, transform: [{ rotate: "-0.15rad" }] }} />
      <PixelText size={34} color={COLORS.neon} shadow={COLORS.neon2}>
        PIXEL
      </PixelText>
      <PixelText size={34} color={COLORS.gold} shadow={COLORS.red} style={{ marginTop: 2 }}>
        ROCKET
      </PixelText>
      <Text style={{ color: COLORS.dim, fontFamily: MONO, marginTop: 14, letterSpacing: 2, fontSize: 11 }}>
        ★ FLY · DODGE · SCORE ★
      </Text>

      <View style={{ height: 36 }} />
      <RetroButton label="▶ PLAY" onPress={onPlay} color={COLORS.green} />
      <RetroButton label="LEADERBOARD" onPress={onLeaderboard} color={COLORS.gold} />

      {best > 0 && (
        <Text style={{ color: COLORS.dim, fontFamily: MONO, marginTop: 22, fontSize: 12 }}>
          SESSION BEST: <Text style={{ color: COLORS.gold }}>{best}</Text>
        </Text>
      )}
    </View>
  );
}

// --- Game Over -----------------------------------------------------------

function GameOver({ score, best, isBest, name, setName, onRetry, onMenu, onSubmitted }) {
  const [status, setStatus] = useState("idle"); // idle | sending | error
  const canSubmit = name.trim().length > 0 && status !== "sending";

  const submit = async () => {
    if (!canSubmit) return;
    setStatus("sending");
    try {
      await submitScore(name, score);
      onSubmitted();
    } catch {
      setStatus("error");
    }
  };

  return (
    <View style={center}>
      <PixelText size={30} color={COLORS.red} shadow={COLORS.shadow}>
        GAME OVER
      </PixelText>

      <View style={{ height: 20 }} />
      <Text style={{ color: COLORS.dim, fontFamily: MONO, fontSize: 12, letterSpacing: 2 }}>SCORE</Text>
      <PixelText size={48} color={COLORS.ink} shadow={COLORS.neon}>
        {score}
      </PixelText>

      {isBest ? (
        <PixelText size={14} color={COLORS.gold} shadow={COLORS.red} style={{ marginTop: 8 }}>
          ★ NEW BEST! ★
        </PixelText>
      ) : (
        <Text style={{ color: COLORS.dim, fontFamily: MONO, fontSize: 12, marginTop: 8 }}>
          BEST: {best}
        </Text>
      )}

      <Divider />

      <Text style={{ color: COLORS.dim, fontFamily: MONO, fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>
        ENTER NAME FOR LEADERBOARD
      </Text>
      <TextInput
        value={name}
        onChangeText={(t) => setName(t.replace(/[^a-zA-Z0-9 ]/g, "").slice(0, 12))}
        autoCapitalize="characters"
        placeholder="AAA"
        placeholderTextColor={COLORS.dim}
        maxLength={12}
        style={{
          color: COLORS.neon,
          fontFamily: MONO,
          fontSize: 22,
          fontWeight: "bold",
          letterSpacing: 6,
          textAlign: "center",
          borderColor: COLORS.neon,
          borderWidth: 3,
          paddingVertical: 8,
          minWidth: 200,
          backgroundColor: COLORS.panel,
        }}
      />

      {status === "error" && (
        <Text style={{ color: COLORS.red, fontFamily: MONO, fontSize: 11, marginTop: 10, textAlign: "center" }}>
          SERVER OFFLINE — start the backend{"\n"}(`npm start` in /server)
        </Text>
      )}

      <View style={{ height: 14 }} />
      <RetroButton
        label={status === "sending" ? "SENDING…" : "SUBMIT SCORE"}
        onPress={submit}
        color={canSubmit ? COLORS.green : COLORS.dim}
      />

      <View style={{ flexDirection: "row", gap: 10, marginTop: 2 }}>
        <Pressable onPress={onRetry}>
          <Text style={linkStyle}>↻ RETRY</Text>
        </Pressable>
        <Pressable onPress={onMenu}>
          <Text style={linkStyle}>⌂ MENU</Text>
        </Pressable>
      </View>
    </View>
  );
}

// --- Phone frame (web only) ---------------------------------------------

function PhoneFrame({ children }) {
  if (Platform.OS !== "web") {
    return <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bgDeep }}>{children}</SafeAreaView>;
  }
  // On the web, render a centered phone-shaped device so it feels like a handheld.
  return (
    <View style={{ flex: 1, backgroundColor: "#05010f", alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: 400,
          height: 760,
          maxWidth: "100%",
          maxHeight: "100%",
          borderRadius: 28,
          borderColor: "#241a44",
          borderWidth: 10,
          overflow: "hidden",
          backgroundColor: COLORS.bg,
        }}
      >
        {children}
      </View>
    </View>
  );
}

const center = { flex: 1, alignItems: "center", justifyContent: "center", padding: 22 };
const linkStyle = {
  color: COLORS.neon2,
  fontFamily: MONO,
  fontSize: 14,
  fontWeight: "bold",
  letterSpacing: 1,
  padding: 10,
};
