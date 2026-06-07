# 🚀 Pixel Rocket

A fun little **8-bit endless flyer** built with React Native (Expo) and a tiny
Node leaderboard backend. Tap to thrust your pixel rocket through neon crystal
gates, grab bonus stars, and fight for a spot on the global high-score board.

```
   PIXEL
   ROCKET
  ★ FLY · DODGE · SCORE ★
```

## What's inside

| Folder    | What it is                                                            |
| --------- | --------------------------------------------------------------------- |
| `app/`    | The Expo / React Native game (runs on iOS, Android, and the web)      |
| `server/` | An Express leaderboard API that stores scores in a local JSON file    |

### Gameplay
- **Tap anywhere** (or click) to fire the rocket's thruster — gravity does the rest.
- Fly through the gaps in the green crystal pillars: **+1 point** each.
- Snag the golden **bonus star** tucked in some gaps: **+5 points**.
- The gaps tighten and the world speeds up the longer you survive.
- Beat your run, enter a 3-letter (or longer) name, and submit to the leaderboard.

Everything is drawn from hand-made pixel sprites — no image assets, just colored blocks.

## Running it

You need **two terminals**: one for the backend, one for the game.

### 1. Start the leaderboard backend
```bash
cd server
npm install      # first time only
npm start        # → http://localhost:4000
```

### 2. Start the game

```bash
cd app
npm install      # first time only
npm run web      # easiest: opens in your browser
# or: npm run ios / npm run android for a simulator/emulator
```

The browser build renders inside a phone-shaped frame so it feels like a handheld.

### Playing on a real phone (Expo Go)
`localhost` won't resolve from your phone, so point the app at your computer's
LAN IP when starting Expo:

```bash
cd app
EXPO_PUBLIC_API_URL=http://192.168.1.20:4000 npm start   # use YOUR machine's IP
```

Then scan the QR code with the Expo Go app. (The game itself works offline — only
the leaderboard needs the backend.)

## Backend API

| Method | Route                | Description                                  |
| ------ | -------------------- | -------------------------------------------- |
| `GET`  | `/health`            | `{ ok: true }`                               |
| `GET`  | `/leaderboard?limit` | Top scores (default 10, max 100)             |
| `POST` | `/scores`            | Submit `{ name, score }`; returns your rank  |

Scores live in `server/data/leaderboard.json`. Delete that file to reset the board.

## Project layout

```
app/
  App.js              # screen router: menu → game → game over → leaderboard
  src/
    GameScreen.js     # the physics loop, obstacles, collisions, rendering
    PixelSprite.js    # generic pixel-art grid renderer (memoized)
    sprites.js        # rocket / flame / star pixel data
    Leaderboard.js    # high-score screen (fetches the API)
    ui.js             # retro buttons + pixel text
    theme.js          # color palette + monospace font
    api.js / config.js# leaderboard client + backend URL
server/
  index.js            # Express API
  data/leaderboard.json
```

Built as a first project with Claude Code. Have fun! 🎮
