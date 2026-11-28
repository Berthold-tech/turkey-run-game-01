// Seeded random numbers (mulberry32) so a shot with the same seed
// always stages the exact same scene.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Whole-number roll in [min, max] inclusive — used for pickup heights
// and spawn counts so the spread reads as deliberate, not continuous.
export function int(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

// Same roll as pick(), named for call sites that read better as a choice.
export function choice(rng, items) {
  return pick(rng, items);
}

export function chance(rng, p) {
  return rng() < p;
}

// Fisher–Yates on a copy: the caller's array keeps its order, the
// returned one is a fresh permutation. Used to vary which hideout kind
// or pickup pattern shows up first without biasing the spawn stream.
export function shuffle(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Weighted pick from [value, weight] pairs; total weight need not be 1.
export function weighted(rng, pairs) {
  let total = 0;
  for (const [, w] of pairs) total += w;
  let roll = rng() * total;
  for (const [value, w] of pairs) {
    roll -= w;
    if (roll <= 0) return value;
  }
  return pairs[pairs.length - 1][0];
}
