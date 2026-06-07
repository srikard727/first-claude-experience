// Pixel Rocket — leaderboard backend
// A tiny Express API that stores high scores in a local JSON file.
// No database or native dependencies required, so it runs anywhere Node runs.

import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "data");
const DATA_FILE = join(DATA_DIR, "leaderboard.json");
const PLAYERS_FILE = join(DATA_DIR, "players.json");
const PORT = process.env.PORT || 4000;
const MAX_ENTRIES = 100; // keep the file from growing forever

const CHALLENGE_TEMPLATES = [
  { id: "no-stars", description: "Score 30 points without grabbing a single star." },
  { id: "survive-60", description: "Survive for 60 seconds in one run." },
  { id: "star-hunter", description: "Collect 10 stars in a single run." },
  { id: "close-call", description: "Pass through 5 pillar gaps without grabbing a star." },
  { id: "high-flyer", description: "Reach a score of 50 in a single run." },
];

const app = express();
app.use(cors());
app.use(express.json());

// --- tiny JSON "database" -------------------------------------------------

async function loadScores() {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") return []; // no file yet
    throw err;
  }
}

async function saveScores(scores) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(scores, null, 2), "utf8");
}

// Highest score first; ties broken by who got there first.
function rank(scores) {
  return [...scores].sort((a, b) => b.score - a.score || a.createdAt - b.createdAt);
}

function sanitizeName(name) {
  return String(name ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .slice(0, 12) || "ACE";
}

// --- players (identity, stats, streaks) -----------------------------------

async function loadPlayers() {
  try {
    const raw = await readFile(PLAYERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    if (err.code === "ENOENT") return {}; // no file yet
    throw err;
  }
}

async function savePlayers(players) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(PLAYERS_FILE, JSON.stringify(players, null, 2), "utf8");
}

function todayString(date = new Date()) {
  return date.toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function daysBetween(a, b) {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

// Deterministic pick from today's date, so everyone gets the same challenge
// and it naturally rotates at midnight without any persistence or cron jobs.
function dailyChallenge(date = new Date()) {
  const key = todayString(date);
  let hash = 5381;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) + hash + key.charCodeAt(i)) | 0; // djb2
  }
  const index = Math.abs(hash) % CHALLENGE_TEMPLATES.length;
  return { date: key, ...CHALLENGE_TEMPLATES[index] };
}

// --- routes ---------------------------------------------------------------

app.get("/health", (_req, res) => res.json({ ok: true }));

// Top scores (default 10, max 100).
app.get("/leaderboard", async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), MAX_ENTRIES);
    const scores = rank(await loadScores()).slice(0, limit);
    res.json(
      scores.map((s, i) => ({
        rank: i + 1,
        name: s.name,
        score: s.score,
        createdAt: s.createdAt,
      }))
    );
  } catch (err) {
    next(err);
  }
});

// Submit a new score. Returns the player's rank + whether they made the board.
app.post("/scores", async (req, res, next) => {
  try {
    const score = Math.floor(Number(req.body?.score));
    if (!Number.isFinite(score) || score < 0 || score > 1_000_000) {
      return res.status(400).json({ error: "Invalid score." });
    }
    const name = sanitizeName(req.body?.name);
    const entry = { name, score, createdAt: Date.now() };

    const scores = rank([...(await loadScores()), entry]).slice(0, MAX_ENTRIES);
    await saveScores(scores);

    const placement = scores.findIndex(
      (s) => s.createdAt === entry.createdAt && s.score === entry.score
    );
    res.status(201).json({
      saved: placement !== -1,
      rank: placement === -1 ? null : placement + 1,
      name,
      score,
    });
  } catch (err) {
    next(err);
  }
});

// Create a new player identity. Returns a generated id + starting record.
app.post("/players", async (_req, res, next) => {
  try {
    const playerId = randomUUID();
    const record = {
      gamesPlayed: 0,
      bestScore: 0,
      lastPlayed: null,
      streak: 0,
      lastCheckin: null,
    };

    const players = await loadPlayers();
    players[playerId] = record;
    await savePlayers(players);

    res.status(201).json({ playerId, ...record });
  } catch (err) {
    next(err);
  }
});

// Look up a player's stats.
app.get("/players/:id", async (req, res, next) => {
  try {
    const players = await loadPlayers();
    const record = players[req.params.id];
    if (!record) return res.status(404).json({ error: "Player not found." });

    res.json({ playerId: req.params.id, ...record });
  } catch (err) {
    next(err);
  }
});

// Daily check-in: builds (or breaks) a login streak.
app.post("/players/:id/checkin", async (req, res, next) => {
  try {
    const players = await loadPlayers();
    const record = players[req.params.id];
    if (!record) return res.status(404).json({ error: "Player not found." });

    const today = todayString();
    if (record.lastCheckin === today) {
      return res.json({ playerId: req.params.id, ...record, alreadyCheckedIn: true });
    }

    const gap = record.lastCheckin ? daysBetween(record.lastCheckin, today) : null;
    record.streak = gap === 1 ? record.streak + 1 : 1;
    record.lastCheckin = today;

    players[req.params.id] = record;
    await savePlayers(players);

    res.json({ playerId: req.params.id, ...record, alreadyCheckedIn: false });
  } catch (err) {
    next(err);
  }
});

// Today's challenge — deterministic from the date, resets at midnight.
app.get("/daily", (_req, res) => {
  res.json(dailyChallenge());
});

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`🚀 Pixel Rocket leaderboard running on http://localhost:${PORT}`);
});
