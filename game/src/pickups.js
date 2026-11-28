// Pickups and hideouts: corn, pumpkin slices and the rare golden
// feather; haystacks, crates and bushes the turkey can hide in.

import { GROUND_Y } from './config.js';
import { range, int, pick, choice, weighted, shuffle } from './random.js';

// Magnet radius: pickups this close to the turkey drift toward it, so
// a near-miss still feels rewarding instead of fiddly.
const MAGNET_RADIUS = 130;
const MAGNET_PULL = 4.2;

export function createPickups() {
  return { items: [], hideouts: [], nextPickupM: 8, nextHideoutM: 20, nextOvenM: 212, nextForkM: 120 };
}

function hideoutKindFor(stageId, rng) {
  // One roll per hideout, exactly like the original pick() call, so
  // the seeded spawn stream (and the autopilot's winning seed 1) does
  // not drift when this helper changes.
  if (stageId === 3) return pick(rng, ['crate', 'crate', 'barrel']);
  if (stageId === 2) return pick(rng, ['hay', 'crate', 'hay']);
  return pick(rng, ['hay', 'hay', 'bush']);
}

export function ensureAhead(p, rng, distanceM, stage) {
  // Keep pickups and hideouts spawned a little past the turkey.
  while (p.nextPickupM < distanceM + 40) {
    const m = p.nextPickupM;
    // Weighted roll keeps feathers rare (~1 in 8) without a nested
    // chance() chain that is easy to misread.
    const kind = weighted(rng, [['feather', 1], ['pumpkin', 2], ['corn', 5]]);
    const x = m * 40;
    p.items.push({
      kind,
      x: x + range(rng, -120, 120),
      y: kind === 'feather' ? GROUND_Y - int(rng, 130, 200) : GROUND_Y - int(rng, 56, 110),
      taken: false,
      bob: range(rng, 0, 6.28),
      pop: 0,
    });
    p.nextPickupM += stage.pickupsEveryM * range(rng, 0.7, 1.3);
  }
  while (p.nextHideoutM < distanceM + 40) {
    const m = p.nextHideoutM;
    p.hideouts.push({
      kind: hideoutKindFor(stage.id, rng),
      x: m * 40 + range(rng, -100, 100),
      checked: false,
      shake: 0,
    });
    p.nextHideoutM += stage.hideoutsEveryM * range(rng, 0.85, 1.2);
  }
}

export function pruneBehind(p, distanceM) {
  const cutoff = (distanceM - 30) * 40;
  // Keep a just-grabbed item alive while its pop animation plays out.
  p.items = p.items.filter((i) => (!i.taken || i.pop > 0) && i.x > cutoff);
  p.hideouts = p.hideouts.filter((h) => h.x > cutoff);
  for (const h of p.hideouts) h.shake = Math.max(0, h.shake - 0.016);
}

export function collectPickups(p, tb, events) {
  let gained = 0;
  const cx = tb.x + tb.w / 2;
  const cy = tb.y + tb.h / 2;
  for (const item of p.items) {
    // Pop animation after a grab decays here so render can swell the
    // item for a few frames instead of it vanishing instantly. Taken
    // items are pruned behind the turkey, so the timer always drains.
    if (item.pop > 0) item.pop = Math.max(0, item.pop - 1 / 60);
    if (item.taken) continue;
    const dx = Math.abs(item.x - cx);
    const dy = Math.abs(item.y - cy);
    // Magnet: close pickups slide toward the turkey, so a near-miss
    // still pays off and the run feels generous.
    if (dx < MAGNET_RADIUS && dy < MAGNET_RADIUS) {
      const pull = MAGNET_PULL * (1 - Math.hypot(dx, dy) / (MAGNET_RADIUS * 1.5));
      if (pull > 0) {
        item.x += Math.sign(cx - item.x) * Math.min(pull, dx);
        item.y += Math.sign(cy - item.y) * Math.min(pull, dy);
      }
    }
    if (dx < 52 && dy < 62) {
      item.taken = true;
      item.pop = 0.22;
      if (item.kind === 'corn') { gained += 10; if (events) events.corn = true; }
      if (item.kind === 'pumpkin') { gained += 25; if (events) events.pumpkin = true; }
      if (item.kind === 'feather') { gained += 50; if (events) events.feather = true; }
    }
  }
  return gained;
}
