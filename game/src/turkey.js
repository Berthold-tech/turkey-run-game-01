// The turkey: run, jump, dash and hide. Pure movement + animation state;
// the world decides what the turkey runs into.

import { TURKEY, GROUND_Y } from './config.js';

export function createTurkey(x) {
  return {
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    facing: 1,
    onGround: true,
    hidden: false,
    hideout: null,
    dashTimer: 0,
    dashCooldown: 0,
    invuln: 0,
    runCycle: 0,
    squash: 0,
    gobbleCooldown: 0,
  };
}

export function updateTurkey(t, input, dt, audio) {
  const left = (input & 1) !== 0;
  const right = (input & 2) !== 0;
  const jump = (input & 4) !== 0;
  const hide = (input & 8) !== 0;
  const dash = (input & 16) !== 0;

  t.invuln = Math.max(0, t.invuln - dt);
  t.dashCooldown = Math.max(0, t.dashCooldown - dt);
  t.gobbleCooldown = Math.max(0, t.gobbleCooldown - dt);
  t.squash = Math.max(0, t.squash - dt * 4);

  // Hiding freezes the turkey inside its haystack.
  if (t.hidden) {
    t.vx = 0;
    t.vy = 0;
    if (!hide || !t.hideout) {
      t.hidden = false;
      t.hideout = null;
    }
    return;
  }

  // Dash: a short burst of speed with a cooldown, usable in the air.
  if (dash && t.dashCooldown <= 0 && t.dashTimer <= 0) {
    t.dashTimer = TURKEY.dashTime;
    t.dashCooldown = TURKEY.dashCooldown;
    t.vy = Math.min(t.vy, 0);
    if (audio) audio.dash();
  }

  const speed = t.onGround ? TURKEY.runSpeed : TURKEY.airSpeed;
  let target = 0;
  if (left) target -= speed;
  if (right) target += speed;
  if (target !== 0) t.facing = target > 0 ? 1 : -1;

  if (t.dashTimer > 0) {
    t.dashTimer -= dt;
    t.vx = t.facing * TURKEY.dashSpeed;
  } else {
    const accel = t.onGround ? 2600 : 1800;
    const diff = target - t.vx;
    const step = Math.max(-accel * dt, Math.min(accel * dt, diff));
    t.vx += step;
  }

  if (jump && t.onGround) {
    t.vy = TURKEY.jumpVel;
    t.onGround = false;
    t.squash = 0.25;
    if (audio) audio.jump();
  }

  t.vy += TURKEY.gravity * dt;
  t.x += t.vx * dt;
  t.y += t.vy * dt;

  if (t.y >= GROUND_Y) {
    if (!t.onGround && t.vy > 300) t.squash = 0.3;
    t.y = GROUND_Y;
    t.vy = 0;
    t.onGround = true;
  }

  if (t.x < 40) t.x = 40;

  if (Math.abs(t.vx) > 40 && t.onGround) {
    t.runCycle += dt * Math.abs(t.vx) * 0.045;
  }
}

// Try to slip into a nearby hideout. `seen` says whether the farmer
// watched the turkey go in — a hideout entered unseen is one the
// farmer will not think to check.
export function tryHide(t, hideouts, seen = false) {
  if (!t.onGround || t.hidden) return false;
  let best = null;
  let bestDist = 90;
  for (const h of hideouts) {
    const d = Math.abs(h.x - t.x);
    if (d < bestDist && !h.checked) {
      best = h;
      bestDist = d;
    }
  }
  if (!best) return false;
  t.hidden = true;
  t.hideout = best;
  best.sneaky = !seen;
  t.x = best.x;
  t.vx = 0;
  t.vy = 0;
  return true;
}

// A hit costs a life unless the turkey is dashing or briefly invulnerable.
export function damageTurkey(t, audio) {
  if (t.invuln > 0 || t.dashTimer > 0) return false;
  t.invuln = TURKEY.invulnTime;
  if (audio) audio.thud();
  return true;
}

export function turkeyBounds(t) {
  return {
    x: t.x - t.width / 2,
    y: t.y - t.height,
    w: t.width,
    h: t.height,
  };
}
