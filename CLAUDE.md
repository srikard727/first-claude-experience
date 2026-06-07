# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

**Pixel Rocket** — an 8-bit endless-flyer mobile game (Expo / React Native) with a
small Node leaderboard backend. See `README.md` for gameplay and full run instructions.

## Layout

- `app/` — the Expo React Native game (iOS / Android / web).
- `server/` — Express leaderboard API; scores persist to `server/data/leaderboard.json`.

## Commands

Backend (`server/`):
- `npm install` then `npm start` — runs the API on http://localhost:4000.
- `npm run dev` — same with `node --watch` auto-reload.

Game (`app/`):
- `npm run web` — run in a browser (fastest way to see it).
- `npm run ios` / `npm run android` — run in a simulator/emulator.
- `npm start` — Expo dev server + QR code for Expo Go on a device.
- `npx expo export --platform ios|web --output-dir <dir>` — bundle to verify the
  whole app compiles without launching a simulator (good as a quick CI/smoke check).

## Architecture notes

- `app/App.js` is a tiny screen router (`menu → play → gameover → leaderboard`)
  using local state; there is no navigation library.
- `app/src/GameScreen.js` holds all gameplay: a `requestAnimationFrame` loop drives
  physics stored in a `useRef` (mutated in place), with a frame-counter `useState`
  forcing re-render. All tuning is scaled to the play-area size from `onLayout`, so
  the game adapts to any screen.
- Visuals are pure pixel art: `PixelSprite.js` renders a grid of colored `View`s
  from data in `sprites.js`. `PixelSprite` is memoized so moving a sprite never
  re-renders its internal pixels.
- The app talks to the backend via `app/src/api.js`; the base URL is resolved in
  `app/src/config.js` (override with `EXPO_PUBLIC_API_URL` for a physical device).
- The game is fully playable offline — only the leaderboard needs the backend.

## Conventions

- `app/AGENTS.md` asks you to consult the Expo v56 docs before adding any
  Expo-specific modules. The current code intentionally sticks to core React
  Native primitives plus `expo-status-bar` to stay version-stable.
