// Pixel Rocket — leaderboard backend
// A tiny Express API that stores high scores in a local JSON file.
// No database or native dependencies required, so it runs anywhere Node runs.

import express from "express";
import cors from "cors";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "data");
const DATA_FILE = join(DATA_DIR, "leaderboard.json");
const PORT = process.env.PORT || 4000;
const MAX_ENTRIES = 100; // keep the file from growing forever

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

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`🚀 Pixel Rocket leaderboard running on http://localhost:${PORT}`);
});
