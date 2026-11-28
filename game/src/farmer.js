// The farmer: patrols with a vision cone, gets suspicious ("?"), chases
// ("!"), and searches the haystacks when he loses the trail. Pure AI;
// the world owns spawning and catching.

import { FARMER, GROUND_Y } from './config.js';

export const FARMER_STATE = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  SEARCH: 'search',
  STUMBLE: 'stumble',
};

export function createFarmer(x, stage) {
  return {
    x,
    y: GROUND_Y,
    width: FARMER.width,
    height: FARMER.height,
    facing: -1,
    state: FARMER_STATE.PATROL,
    stateTime: 0,
    patrolMin: x - 260,
    patrolMax: x + 260,
    patrolDir: 1,
    suspiciousTimer: 0,
    loseSightTimer: 0,
    lastSeenX: x,
    searchTarget: null,
    walkCycle: 0,
    speed: stage.farmerSpeed,
    coneRange: stage.coneRange,
    coneHalfAngle: stage.coneHalfAngle,
  };
}

// Can the farmer see the turkey right now? Hidden turkeys are invisible,
// and the cone only reaches forward within its half-angle.
export function canSee(f, t) {
  if (t.hidden) return false;
  const dx = t.x - f.x;
  const dy = (t.y - t.height / 2) - (f.y - f.height * 0.65);
  const dist = Math.hypot(dx, dy);
  if (dist > f.coneRange) return false;
  const angleTo = Math.atan2(dy, dx);
  const facingAngle = f.facing > 0 ? 0 : Math.PI;
  let diff = Math.abs(angleTo - facingAngle);
  if (diff > Math.PI) diff = Math.PI * 2 - diff;
  return diff < f.coneHalfAngle;
}

export function updateFarmer(f, t, dt, stage, hideouts, events) {
  f.stateTime += dt;
  const sees = canSee(f, t);
  if (sees) {
    f.lastSeenX = t.x;
    f.loseSightTimer = 0;
  }

  let move = 0;
  let speed = 0;

  switch (f.state) {
    case FARMER_STATE.PATROL: {
      speed = FARMER.patrolSpeed;
      move = f.patrolDir;
      f.x += move * speed * dt;
      if (f.x < f.patrolMin) { f.x = f.patrolMin; f.patrolDir = 1; }
      if (f.x > f.patrolMax) { f.x = f.patrolMax; f.patrolDir = -1; }
      f.facing = f.patrolDir;
      if (sees) {
        f.state = FARMER_STATE.SUSPICIOUS;
        f.stateTime = 0;
        f.suspiciousTimer = 0;
        if (events) events.spotted = true;
      }
      break;
    }
    case FARMER_STATE.SUSPICIOUS: {
      // Freeze, stare, "?" — then decide.
      f.suspiciousTimer += dt;
      f.facing = t.x >= f.x ? 1 : -1;
      if (f.suspiciousTimer >= FARMER.suspiciousTime) {
        if (sees) {
          f.state = FARMER_STATE.CHASE;
          f.stateTime = 0;
          if (events) events.chase = true;
        } else {
          f.state = FARMER_STATE.PATROL;
          f.stateTime = 0;
        }
      }
      break;
    }
    case FARMER_STATE.CHASE: {
      speed = f.speed * FARMER.chaseSpeedMul;
      move = t.x >= f.x ? 1 : -1;
      f.facing = move;
      f.x += move * speed * dt;
      if (!sees) {
        f.loseSightTimer += dt;
        if (f.loseSightTimer >= FARMER.loseSightTime) {
          f.state = FARMER_STATE.SEARCH;
          f.stateTime = 0;
          // If he watched the turkey dive into a haystack, he goes
          // straight for it. Otherwise he checks the nearest obvious
          // hideout near the last seen spot — a turkey that slipped in
          // unseen is safe in there.
          if (t.hidden && t.hideout && !t.hideout.sneaky) {
            f.searchTarget = t.hideout;
          } else {
            let best = null;
            let bestD = 420;
            for (const h of hideouts) {
              if (h.sneaky) continue;
              const d = Math.abs(h.x - f.lastSeenX);
              if (!h.checked && d < bestD) { best = h; bestD = d; }
            }
            f.searchTarget = best;
          }
          if (events) events.lostTrail = true;
        }
      }
      break;
    }
    case FARMER_STATE.SEARCH: {
      speed = FARMER.searchSpeed;
      const targetX = f.searchTarget ? f.searchTarget.x : f.lastSeenX;
      const dx = targetX - f.x;
      if (Math.abs(dx) > 12) {
        move = dx > 0 ? 1 : -1;
        f.facing = move;
        f.x += move * speed * dt;
      } else if (f.searchTarget) {
        // Rummage the haystack — the turkey inside is safe only if the
        // farmer gives up before finding it.
        f.searchTarget.checked = true;
        f.searchTarget.shake = 0.9;
        if (events) events.checkedHay = true;
        f.searchTarget = null;
        f.state = FARMER_STATE.STUMBLE;
        f.stateTime = 0;
      } else {
        f.state = FARMER_STATE.PATROL;
        f.stateTime = 0;
      }
      if (sees) {
        f.state = FARMER_STATE.CHASE;
        f.stateTime = 0;
        if (events) events.chase = true;
      }
      break;
    }
    case FARMER_STATE.STUMBLE: {
      // Comic trip: he found nothing, dusts himself off, goes back.
      if (f.stateTime > 1.1) {
        f.state = FARMER_STATE.PATROL;
        f.stateTime = 0;
        f.patrolMin = f.x - 260;
        f.patrolMax = f.x + 260;
      }
      break;
    }
    default:
      break;
  }

  if (move !== 0) f.walkCycle += dt * Math.abs(speed) * 0.06;
  if (f.x < 40) f.x = 40;
}

export function farmerCatches(f, t) {
  // A dashing turkey barrels straight through the farmer — that is the
  // skill move for getting past a frozen, suspicious farmer. And a
  // turkey flying over his head cannot be grabbed: he can only catch
  // feet that are near the ground.
  if (t.hidden || t.invuln > 0 || t.dashTimer > 0) return false;
  if (t.y < GROUND_Y - 40) return false;
  const dx = Math.abs(f.x - t.x);
  const dy = Math.abs((f.y - f.height / 2) - (t.y - t.height / 2));
  return dx < FARMER.catchRadius && dy < 62;
}

export function farmerBounds(f) {
  return { x: f.x - f.width / 2, y: f.y - f.height, w: f.width, h: f.height };
}
