// The world: screens, stages, distance, score, lives and the fixed-step
// rules that bind turkey, farmer, hazards and pickups together.
// Pure logic — no drawing, no browser calls — so shots can simulate it
// headlessly with a seeded RNG.

import {
  GROUND_Y, PX_PER_METER, ESCAPE_DISTANCE_M, STAGES, SCORE, stageForDistance,
} from './config.js';
import { mulberry32, range, choice } from './random.js';
import { createTurkey, updateTurkey, tryHide, damageTurkey, turkeyBounds } from './turkey.js';
import { createFarmer, updateFarmer, farmerCatches, canSee, FARMER_STATE } from './farmer.js';
import { createHazards, updateHazards, hazardsHit, spawnOven, spawnTile, spawnFork } from './hazards.js';
import { createPickups, ensureAhead, pruneBehind, collectPickups } from './pickups.js';

export const SCREEN = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  ESCAPED: 'escaped',
  CAUGHT: 'caught',
};

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  const stage = STAGES[0];
  const world = {
    seed,
    rng,
    screen: SCREEN.TITLE,
    time: 0,
    distanceM: 0,
    score: 0,
    lives: 3,
    stage,
    stageIndex: 0,
    turkey: createTurkey(320),
    farmer: createFarmer(1500, stage),
    hazards: createHazards(),
    pickups: createPickups(),
    particles: [],
    banner: null,
    bannerTime: 0,
    stats: { corn: 0, pumpkin: 0, feather: 0, hides: 0, dashes: 0, escapes: 0 },
    events: {},
    cameraX: 0,
    best: { score: 0, distance: 0 },
    muted: false,
    message: null,
    messageTime: 0,
    escapedAt: 0,
    caughtReason: 'knife',
    shake: 0,
    flash: 0,
  };
  // Pre-place the stage-3 ovens and stage-2/3 traps by distance so the
  // world is the same every run with the same seed.
  for (let m = 214; m < 296; m += 26) spawnOven(world.hazards, m * PX_PER_METER);
  for (let m = 232; m < 292; m += 31) spawnTile(world.hazards, m * PX_PER_METER);
  for (let m = 118; m < 196; m += 39) spawnFork(world.hazards, m * PX_PER_METER);
  ensureAhead(world.pickups, rng, 0, stage);
  return world;
}

export function startRun(world, seed) {
  const fresh = createWorld(seed ?? world.seed);
  fresh.best = world.best;
  fresh.muted = world.muted;
  Object.assign(world, fresh);
  world.screen = SCREEN.PLAY;
  setBanner(world, 'RUN! The farmer is coming…', 2.2);
}

function setBanner(world, text, dur = 2.0) {
  world.banner = text;
  world.bannerTime = dur;
}

function setMessage(world, text, dur = 1.6) {
  world.message = text;
  world.messageTime = dur;
}

export function stageAdvance(world) {
  const next = stageForDistance(world.distanceM);
  if (next.id !== world.stage.id) {
    world.stageIndex = next.id - 1;
    world.stage = next;
    world.score += SCORE.stageClear;
    world.farmer.speed = next.farmerSpeed;
    world.farmer.coneRange = next.coneRange;
    world.farmer.coneHalfAngle = next.coneHalfAngle;
    world.farmer.state = FARMER_STATE.PATROL;
    world.farmer.stateTime = 0;
    // The farmer falls behind at the stage gate — a breather, and a
    // reason the next stage starts with a fresh patrol.
    world.farmer.x = world.turkey.x - 420;
    world.farmer.patrolMin = world.farmer.x - 240;
    world.farmer.patrolMax = world.farmer.x + 240;
    setBanner(world, `STAGE ${next.id} — ${next.name}`, 2.6);
    return next;
  }
  return null;
}

function spawnLeaf(world) {
  const rng = world.rng;
  world.particles.push({
    kind: 'leaf',
    x: world.cameraX + range(rng, 0, 1280),
    y: -20,
    vx: range(rng, -30, -70),
    vy: range(rng, 40, 90),
    rot: range(rng, 0, 6.28),
    vr: range(rng, -2, 2),
    color: choice(rng, ['#e67e22', '#c0392b', '#f1c40f', '#d35400']),
    size: range(rng, 8, 16),
    life: 9,
  });
}

function burstFeathers(world, x, y, n = 10) {
  for (let i = 0; i < n; i++) {
    world.particles.push({
      kind: 'feather',
      x,
      y,
      vx: range(world.rng, -160, 160),
      vy: range(world.rng, -260, -40),
      rot: range(world.rng, 0, 6.28),
      vr: range(world.rng, -6, 6),
      color: choice(world.rng, ['#8b5a2b', '#e67e22', '#f1c40f', '#c0392b']),
      size: range(world.rng, 6, 12),
      life: 1.4,
    });
  }
}

// One fixed step (1/60 s). `input` is the INPUT bit mask; `audio` may be
// null in shot staging. Returns the events raised this step.
export function stepWorld(world, input, dt, audio) {
  const ev = {};
  world.events = ev;
  if (world.screen !== SCREEN.PLAY) return ev;

  world.time += dt;
  const t = world.turkey;
  const f = world.farmer;

  // Hiding is a request, not a held state: pressing down near a hideout
  // slips the turkey inside.
  const hidePressed = (input & 8) !== 0;
  if (hidePressed && !t.hidden) {
    const seen = canSee(f, t);
    if (tryHide(t, world.pickups.hideouts, seen)) {
      world.stats.hides++;
      setMessage(world, seen ? 'He saw you hide!' : 'Hidden! Hold still…', 1.4);
      ev.hid = true;
      if (audio) audio.hide();
    }
  }

  updateTurkey(t, input, dt, audio);
  if ((input & 16) !== 0 && t.dashTimer > 0) world.stats.dashes++;

  // Distance is earned by running right; the escape is 300 m away.
  const forward = Math.max(0, t.vx) * dt;
  world.distanceM += forward / PX_PER_METER;
  world.score += Math.floor(forward / PX_PER_METER) * SCORE.meter;
  world.cameraX = Math.max(0, t.x - 320);

  // The farmer keeps pace: if he falls far behind, he hurries ahead to
  // a fresh patrol zone in front of the turkey, facing away so the
  // turkey approaches from his blind side. He never teleports into the
  // turkey's face.
  const farmerGap = f.x - t.x;
  if (f.state === FARMER_STATE.PATROL && (farmerGap < -600 || farmerGap > 1200)) {
    f.x = t.x + 620;
    f.patrolMin = f.x - 260;
    f.patrolMax = f.x + 260;
    f.patrolDir = 1;
    f.facing = 1;
  }

  const farmerEvents = {};
  updateFarmer(f, t, dt, world.stage, world.pickups.hideouts, farmerEvents);
  Object.assign(ev, farmerEvents);
  if (ev.spotted && audio) audio.spotted();
  if (ev.chase && audio) { audio.startHeartbeat(); audio.setMusicTempo(130); }
  if (ev.lostTrail && audio) { audio.stopHeartbeat(); audio.setMusicTempo(170); }
  if (ev.ovenBurst && audio) audio.sizzle();

  ensureAhead(world.pickups, world.rng, world.distanceM, world.stage);
  pruneBehind(world.pickups, world.distanceM);
  updateHazards(world.hazards, dt, world.rng, world.cameraX, world.stage, t.x, ev);

  // Pickups.
  const tb = turkeyBounds(t);
  const gained = collectPickups(world.pickups, tb, ev);
  if (gained > 0) {
    world.score += gained;
    if (ev.feather) {
      world.stats.feather++;
      if (audio) audio.feather();
      setMessage(world, 'GOLDEN FEATHER! +50', 1.6);
    } else if (ev.pumpkin) {
      world.stats.pumpkin++;
      if (audio) audio.pickup();
      setMessage(world, 'Pumpkin slice! +25', 1.2);
    } else if (ev.corn) {
      world.stats.corn++;
      if (audio) audio.pickup();
    }
  }

  // Found in the haystack: the farmer lifts the lid.
  if (t.hidden && t.hideout && t.hideout.checked) {
    endCaught(world, 'haystack', audio);
    return ev;
  }

  // Caught by the farmer himself — unless we bumped into his back while
  // he patrols unaware. Then he just gets suspicious and whirls around,
  // which buys the turkey 0.7 s to get away.
  if (farmerCatches(f, t)) {
    const bumpedHisBack = f.state === FARMER_STATE.PATROL && (f.x - t.x) * f.facing > 0;
    if (bumpedHisBack) {
      f.state = FARMER_STATE.SUSPICIOUS;
      f.stateTime = 0;
      f.suspiciousTimer = 0;
      ev.spotted = true;
      if (audio) audio.spotted();
    } else {
      endCaught(world, 'farmer', audio);
      return ev;
    }
  }

  // Hazard hits cost a life.
  const hit = hazardsHit(world.hazards, tb, t.hidden, t.dashTimer > 0);
  if (hit) {
    if (damageTurkey(t, audio)) {
      world.lives--;
      world.shake = 0.35;
      world.flash = 0.25;
      burstFeathers(world, t.x, t.y - 30, 12);
      ev.hit = hit;
      if (world.lives <= 0) {
        endCaught(world, hit, audio);
        return ev;
      }
      setMessage(world, hit === 'oven' ? 'The oven bites! -1 ♥' : hit === 'knife' ? 'Knife! -1 ♥' : 'Ouch! -1 ♥', 1.4);
    }
  }

  // Stage progression and the finish line.
  const advanced = stageAdvance(world);
  if (advanced && audio) audio.stageClear();
  if (world.distanceM >= ESCAPE_DISTANCE_M) {
    endEscaped(world, audio);
    return ev;
  }

  // Ambient autumn leaves, more of them in the farmyard.
  if (world.rng() < dt * (world.stage.id === 1 ? 2.2 : 1.1)) spawnLeaf(world);

  // Particles.
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.kind === 'feather' ? 500 * dt : 12 * dt;
    p.rot += p.vr * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0 && p.y < 760);

  if (world.bannerTime > 0) world.bannerTime -= dt;
  if (world.messageTime > 0) world.messageTime -= dt;
  world.shake = Math.max(0, world.shake - dt);
  world.flash = Math.max(0, world.flash - dt);
  return ev;
}

export function endEscaped(world, audio) {
  world.screen = SCREEN.ESCAPED;
  world.escapedAt = world.time;
  world.score += 200;
  if (audio) {
    audio.stopHeartbeat();
    audio.fanfare();
    audio.stopMusic();
  }
  if (world.score > world.best.score) world.best.score = world.score;
  if (world.distanceM > world.best.distance) world.best.distance = Math.floor(world.distanceM);
}

export function endCaught(world, reason, audio) {
  world.screen = SCREEN.CAUGHT;
  world.caughtReason = reason;
  world.shake = 0.5;
  if (audio) {
    audio.stopHeartbeat();
    audio.caught();
    audio.stopMusic();
  }
  if (world.score > world.best.score) world.best.score = world.score;
  if (world.distanceM > world.best.distance) world.best.distance = Math.floor(world.distanceM);
}

export function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
