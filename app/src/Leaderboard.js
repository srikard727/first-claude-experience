import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { fetchLeaderboard } from "./api";
import { COLORS, MONO } from "./theme";
import { PixelText, RetroButton } from "./ui";

export default function Leaderboard({ onBack, highlightName }) {
  const [state, setState] = useState({ status: "loading", rows: [] });

  useEffect(() => {
    let alive = true;
    fetchLeaderboard(10)
      .then((rows) => alive && setState({ status: "ok", rows }))
      .catch(() => alive && setState({ status: "error", rows: [] }));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <View style={{ flex: 1, padding: 22, alignItems: "center" }}>
      <PixelText size={26} color={COLORS.gold} shadow={COLORS.red}>
        HIGH SCORES
      </PixelText>

      <View style={{ height: 18 }} />

      {state.status === "loading" && (
        <View style={{ marginTop: 40, alignItems: "center" }}>
          <ActivityIndicator color={COLORS.neon} />
          <Text style={{ color: COLORS.dim, fontFamily: MONO, marginTop: 10 }}>LOADING…</Text>
        </View>
      )}

      {state.status === "error" && (
        <View style={{ marginTop: 30, alignItems: "center", paddingHorizontal: 10 }}>
          <PixelText size={14} color={COLORS.red} shadow={COLORS.shadow}>
            CAN'T REACH SERVER
          </PixelText>
          <Text style={{ color: COLORS.dim, fontFamily: MONO, fontSize: 11, textAlign: "center", marginTop: 8 }}>
            Start the backend with{"\n"}`npm start` in the server folder.
          </Text>
        </View>
      )}

      {state.status === "ok" && (
        <ScrollView style={{ alignSelf: "stretch" }} contentContainerStyle={{ paddingBottom: 10 }}>
          {state.rows.length === 0 && (
            <Text style={{ color: COLORS.dim, fontFamily: MONO, textAlign: "center", marginTop: 20 }}>
              NO SCORES YET — BE THE FIRST!
            </Text>
          )}
          {state.rows.map((r, i) => {
            const mine = highlightName && r.name === highlightName;
            return (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 9,
                  paddingHorizontal: 12,
                  marginVertical: 3,
                  backgroundColor: mine ? COLORS.panel : "transparent",
                  borderColor: mine ? COLORS.neon : "transparent",
                  borderWidth: mine ? 2 : 0,
                }}
              >
                <Text style={[rowText, { width: 38, color: rankColor(r.rank) }]}>{pad(r.rank)}</Text>
                <Text style={[rowText, { flex: 1, color: mine ? COLORS.neon : COLORS.ink }]}>{r.name}</Text>
                <Text style={[rowText, { color: COLORS.gold }]}>{r.score}</Text>
              </View>
            );
          })}
        </ScrollView>
      )}

      <RetroButton label="BACK" onPress={onBack} color={COLORS.neon2} />
    </View>
  );
}

const rowText = { fontFamily: MONO, fontSize: 16, fontWeight: "bold", letterSpacing: 1 };
const pad = (n) => String(n).padStart(2, "0");
const rankColor = (r) => (r === 1 ? "#ffd23d" : r === 2 ? "#cfd6e6" : r === 3 ? "#ff9b54" : "#9b8bd6");
