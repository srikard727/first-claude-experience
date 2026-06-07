import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import PixelSprite from "./PixelSprite";
import { ROCKET, FLAME, STAR } from "./sprites";
import { COLORS, MONO } from "./theme";

// Tuning knobs, all expressed relative to the play-area size so the game feels
// identical on a tiny phone or a big browser window.
function makeConfig(W, H) {
  const rocketH = H * 0.085;
  const pixel = rocketH / ROCKET.data.length; // sprite is 9 rows tall
  return {
    W,
    H,
    pixel,
    rocketX: W * 0.26,
    rocketW: ROCKET.data[0].length * pixel,
    rocketH,
    gravity: H * 1.7,
    thrust: -H * 0.55,
    maxFall: H * 0.95,
    barrierW: Math.max(W * 0.15, 44),
    spacing: W * 0.72, // horizontal gap between barriers
    baseSpeed: W * 0.42,
    starPixel: Math.max(H * 0.05, 18) / STAR.data.length,
  };
}

// Difficulty curve: the gap tightens and the world speeds up as you score.
const gapFactor = (score) => Math.max(0.32 - score * 0.006, 0.19);
const speedFactor = (score) => 1 + Math.min(score * 0.02, 1.1);

function makeStars(W, H, n = 28) {
  return Array.from({ length: n }, () => {
    const layer = Math.ceil(Math.random() * 3); // 1=far, 3=near
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      size: layer,
      layer,
    };
  });
}

export default function GameScreen({ width, height, onGameOver }) {
  const cfg = useRef(null);
  const game = useRef(null);
  const [, setTick] = useState(0);

  // (Re)initialise whenever we get a real size to play in.
  if (!cfg.current || cfg.current.W !== width || cfg.current.H !== height) {
    cfg.current = makeConfig(width, height);
    game.current = {
      y: height / 2,
      vel: 0,
      tilt: 0,
      score: 0,
      barriers: [],
      stars: makeStars(width, height),
      bgScroll: 0,
      elapsed: 0,
      lastThrust: -1,
      started: false,
      dead: false,
      spawnX: width + 40,
    };
  }

  const thrust = () => {
    const g = game.current;
    if (g.dead) return;
    g.started = true;
    g.vel = cfg.current.thrust;
    g.lastThrust = g.elapsed;
  };

  useEffect(() => {
    let raf;
    let last = null;
    const loop = (now) => {
      if (last == null) last = now;
      const dt = Math.min((now - last) / 1000, 0.034);
      last = now;
      step(dt);
      setTick((t) => (t + 1) % 1000000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  function step(dt) {
    const c = cfg.current;
    const g = game.current;
    if (g.dead) return;

    g.elapsed += dt;
    const speed = c.baseSpeed * speedFactor(g.score);

    // Parallax starfield always drifts, even on the title hover.
    g.bgScroll += dt;
    for (const s of g.stars) {
      s.x -= speed * (0.15 + s.layer * 0.12) * dt;
      if (s.x < -2) {
        s.x = c.W + 2;
        s.y = Math.random() * c.H;
      }
    }

    if (!g.started) return; // hover until the first tap

    // Rocket physics.
    g.vel = Math.min(g.vel + c.gravity * dt, c.maxFall);
    g.y += g.vel * dt;
    g.tilt = Math.max(-0.5, Math.min(0.9, g.vel / (c.maxFall * 0.8)));

    // Spawn barriers as the world scrolls.
    const last = g.barriers[g.barriers.length - 1];
    if (!last || last.x < c.W - c.spacing) {
      const gap = c.H * gapFactor(g.score);
      const margin = c.H * 0.12;
      const gapY = margin + Math.random() * (c.H - gap - margin * 2);
      g.barriers.push({
        x: c.W + 4,
        gapTop: gapY,
        gapBottom: gapY + gap,
        passed: false,
        // Tuck a bonus star in the middle of the gap fairly often.
        star: Math.random() < 0.55 ? { taken: false } : null,
      });
    }

    // Move barriers, score, drop the off-screen ones.
    for (const b of g.barriers) {
      b.x -= speed * dt;
      if (!b.passed && b.x + c.barrierW < c.rocketX) {
        b.passed = true;
        g.score += 1;
      }
    }
    g.barriers = g.barriers.filter((b) => b.x + c.barrierW > -10);

    // Collision: hitbox slightly tighter than the sprite for fairness.
    const pad = c.rocketH * 0.18;
    const rl = c.rocketX + pad;
    const rr = c.rocketX + c.rocketW - pad;
    const rt = g.y - c.rocketH / 2 + pad;
    const rb = g.y + c.rocketH / 2 - pad;

    if (rt < 0 || rb > c.H) return die(g);

    for (const b of g.barriers) {
      const overlapX = rr > b.x && rl < b.x + c.barrierW;
      if (!overlapX) continue;
      if (rt < b.gapTop || rb > b.gapBottom) return die(g);

      // Grab the bonus star if we're flying through its gap.
      if (b.star && !b.star.taken) {
        const cx = b.x + c.barrierW / 2;
        const cy = (b.gapTop + b.gapBottom) / 2;
        const rx = c.rocketX + c.rocketW / 2;
        if (Math.abs(cx - rx) < c.barrierW && Math.abs(cy - g.y) < c.rocketH) {
          b.star.taken = true;
          g.score += 5;
        }
      }
    }
  }

  function die(g) {
    g.dead = true;
    // Hand the final score up to the app shell.
    setTimeout(() => onGameOver(g.score), 120);
  }

  if (!width || !height) return null;
  const c = cfg.current;
  const g = game.current;
  const flameOn = g.started && !g.dead && g.elapsed - g.lastThrust < 0.18;

  return (
    <Pressable style={{ flex: 1 }} onPressIn={thrust}>
      {/* Parallax starfield */}
      {g.stars.map((s, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            backgroundColor: s.layer === 3 ? COLORS.ink : COLORS.dim,
            opacity: 0.3 + s.layer * 0.22,
          }}
        />
      ))}

      {/* Barriers */}
      {g.barriers.map((b, i) => (
        <React.Fragment key={i}>
          <Barrier x={b.x} top={0} height={b.gapTop} w={c.barrierW} cap="bottom" />
          <Barrier
            x={b.x}
            top={b.gapBottom}
            height={c.H - b.gapBottom}
            w={c.barrierW}
            cap="top"
          />
          {b.star && !b.star.taken && (
            <PixelSprite
              {...STAR}
              pixel={c.starPixel}
              style={{
                position: "absolute",
                left: b.x + c.barrierW / 2 - (STAR.data[0].length * c.starPixel) / 2,
                top:
                  (b.gapTop + b.gapBottom) / 2 -
                  (STAR.data.length * c.starPixel) / 2,
              }}
            />
          )}
        </React.Fragment>
      ))}

      {/* Rocket + flame */}
      <View
        style={{
          position: "absolute",
          left: c.rocketX,
          top: g.y - c.rocketH / 2,
          transform: [{ rotate: `${g.tilt}rad` }],
        }}
      >
        {flameOn && (
          <PixelSprite
            {...FLAME}
            pixel={c.pixel}
            style={{
              position: "absolute",
              left: -FLAME.data[0].length * c.pixel + c.pixel,
              top: c.rocketH / 2 - (FLAME.data.length * c.pixel) / 2,
              opacity: g.elapsed % 0.12 < 0.06 ? 1 : 0.7,
            }}
          />
        )}
        <PixelSprite {...ROCKET} pixel={c.pixel} />
      </View>

      {/* HUD */}
      <View style={{ position: "absolute", top: 14, left: 0, right: 0, alignItems: "center" }}>
        <Text
          style={{
            color: COLORS.ink,
            fontFamily: MONO,
            fontSize: Math.round(c.H * 0.07),
            fontWeight: "bold",
            letterSpacing: 2,
            textShadowColor: COLORS.neon2,
            textShadowOffset: { width: 2, height: 2 },
            textShadowRadius: 0,
          }}
        >
          {g.score}
        </Text>
      </View>

      {!g.started && (
        <View style={{ position: "absolute", top: c.H * 0.62, left: 0, right: 0, alignItems: "center" }}>
          <Text style={{ color: COLORS.gold, fontFamily: MONO, fontSize: 18, letterSpacing: 3, fontWeight: "bold" }}>
            TAP TO FLY
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// A neon crystal pillar with chunky pixel edges.
function Barrier({ x, top, height, w, cap }) {
  if (height <= 0) return null;
  return (
    <View
      style={{
        position: "absolute",
        left: x,
        top,
        width: w,
        height,
        backgroundColor: "#16331f",
        borderColor: COLORS.green,
        borderLeftWidth: 4,
        borderRightWidth: 4,
        [cap === "top" ? "borderTopWidth" : "borderBottomWidth"]: 8,
      }}
    >
      {/* inner pixel stripe for texture */}
      <View
        style={{
          position: "absolute",
          left: w / 2 - 3,
          top: 6,
          bottom: 6,
          width: 6,
          backgroundColor: "#0f7a3a",
          opacity: 0.7,
        }}
      />
    </View>
  );
}
