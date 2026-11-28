// Hazards: carving knives, the kitchen oven, hot floor tiles and
// pitchforks. Spawning is stage-driven; each hazard updates itself and
// reports a hit through the shared events object.

import { GROUND_Y, VIEW_W } from './config.js';
import { range, pick, chance } from './random.js';

export function createHazards() {
  return {
    knives: [],
    ovens: [],
    tiles: [],
    forks: [],
    knifeTimer: 2.2,
    flamePhase: 0,
  };
}

export function spawnKnife(h, rng, cameraX, stage, turkeyX) {
  const kind = chance(rng, 0.55) ? 'slide' : 'fall';
  const x = cameraX + VIEW_W + range(rng, 40, 260);
  if (kind === 'slide') {
    h.knives.push({
      kind: 'slide',
      x,
      y: GROUND_Y - 26,
      vx: -(stage.knifeSpeed + range(rng, 0, 90)),
      vy: 0,
      w: range(rng, 46, 78),
      h: 22,
      spin: range(rng, -2, 2),
      angle: 0,
    });
  } else {
    h.knives.push({
      kind: 'fall',
      x: turkeyX + range(rng, -160, 320),
      y: -60,
      vx: 0,
      vy: stage.knifeSpeed * 0.9,
      w: 34,
      h: 64,
      spin: range(rng, -1.5, 1.5),
      angle: 0,
    });
  }
}

export function spawnOven(h, x) {
  h.ovens.push({ x, y: GROUND_Y, w: 150, h: 150, burst: 0, cycle: 0, warn: false });
}

export function spawnTile(h, x) {
  h.tiles.push({ x, w: 110, hot: 0, cycle: 0 });
}

export function spawnFork(h, x) {
  h.forks.push({ x, y: GROUND_Y, w: 56, h: 52 });
}

export function updateHazards(h, dt, rng, cameraX, stage, turkeyX, events) {
  h.knifeTimer -= dt;
  if (h.knifeTimer <= 0) {
    spawnKnife(h, rng, cameraX, stage, turkeyX);
    h.knifeTimer = stage.knifeInterval * range(rng, 0.8, 1.25);
  }

  for (const k of h.knives) {
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.angle += k.spin * dt;
    if (k.kind === 'fall' && k.y > GROUND_Y - k.h) {
      // A fallen knife sticks in the ground, then vanishes.
      k.y = GROUND_Y - k.h;
      k.vy = 0;
      k.stuck = (k.stuck ?? 0) + dt;
    }
  }
  h.knives = h.knives.filter((k) => k.x > cameraX - 220 && !(k.stuck > 1.4));

  // Ovens: 1.4 s warning (smoke + rattle), then a 0.9 s flame burst.
  for (const o of h.ovens) {
    o.cycle += dt;
    const phase = o.cycle % 2.6;
    o.warn = phase < 1.4;
    o.burst = phase >= 1.4 && phase < 2.3 ? 1 : 0;
    if (phase >= 1.4 && phase - dt < 1.4 && events) events.ovenBurst = true;
  }

  // Hot tiles glow, then scorch for a beat.
  for (const t of h.tiles) {
    t.cycle += dt;
    const phase = t.cycle % 3.2;
    t.hot = phase >= 2.0 && phase < 2.9 ? 1 : 0;
  }

  h.flamePhase += dt;
}

export function hazardsHit(h, tb, hidden, dashing) {
  if (hidden || dashing) return null;
  for (const k of h.knives) {
    const kx = k.x - k.w / 2;
    const ky = k.kind === 'slide' ? k.y - k.h / 2 : k.y;
    if (tb.x < kx + k.w && tb.x + tb.w > kx && tb.y < ky + k.h && tb.y + tb.h > ky) {
      return 'knife';
    }
  }
  for (const o of h.ovens) {
    if (!o.burst) continue;
    // Flame jets out of the oven door to the left.
    const fx = o.x - o.w / 2 - 190;
    const fy = o.y - 96;
    if (tb.x < o.x - o.w / 2 + 20 && tb.x + tb.w > fx && tb.y + tb.h > fy && tb.y < o.y) {
      return 'oven';
    }
  }
  for (const t of h.tiles) {
    if (!t.hot) continue;
    if (tb.x + tb.w > t.x - t.w / 2 && tb.x < t.x + t.w / 2 && tb.y + tb.h > GROUND_Y - 6) {
      return 'tile';
    }
  }
  for (const f of h.forks) {
    const fx = f.x - f.w / 2;
    if (tb.x + tb.w > fx + 6 && tb.x < fx + f.w - 6 && tb.y + tb.h > GROUND_Y - f.h + 14) {
      return 'fork';
    }
  }
  return null;
}
