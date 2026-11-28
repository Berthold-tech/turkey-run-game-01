// All drawing: autumn farmyard, barn and kitchen backdrops, the turkey,
// the farmer with his vision cone, hazards, pickups, particles and every
// screen (title / play / paused / escaped / caught).

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, ESCAPE_DISTANCE_M } from './config.js';
import { FARMER_STATE } from './farmer.js';
import { SCREEN, formatTime } from './world.js';
import { drawHUD, drawHeart } from './hud.js';

function skyGradient(ctx, stageId) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (stageId === 1) {
    g.addColorStop(0, '#ffcf8f');
    g.addColorStop(0.55, '#ffb26b');
    g.addColorStop(1, '#ff9a5c');
  } else if (stageId === 2) {
    g.addColorStop(0, '#7a4a2b');
    g.addColorStop(0.6, '#a06a3c');
    g.addColorStop(1, '#c98d4b');
  } else {
    g.addColorStop(0, '#ffe9c4');
    g.addColorStop(0.6, '#f7c98f');
    g.addColorStop(1, '#e8905a');
  }
  return g;
}

function drawSun(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(x, y, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 30 * s, y + 6 * s, 30 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 32 * s, y + 6 * s, 32 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFence(ctx, camX) {
  ctx.fillStyle = PALETTE.wood;
  const startPost = Math.floor(camX / 90) * 90;
  for (let x = startPost - 90; x < camX + VIEW_W + 90; x += 90) {
    const sx = x - camX;
    ctx.fillRect(sx - 4, GROUND_Y - 64, 8, 64);
    ctx.fillRect(sx - 4, GROUND_Y - 64, 8, 64);
  }
  ctx.fillRect(0, GROUND_Y - 56, VIEW_W, 7);
  ctx.fillRect(0, GROUND_Y - 30, VIEW_W, 7);
}

function drawBarnWall(ctx, camX) {
  ctx.fillStyle = '#6b3a1e';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -((camX * 0.3) % 120); x < VIEW_W; x += 120) {
    ctx.fillRect(x, 0, 6, GROUND_Y);
  }
  // Rafters.
  ctx.fillStyle = '#4a2712';
  ctx.fillRect(0, 60, VIEW_W, 18);
  ctx.fillRect(0, 180, VIEW_W, 14);
  // High window with a shaft of daylight cutting across the barn.
  const winX = 980 - ((camX * 0.25) % 1400);
  ctx.fillStyle = '#3a1f0d';
  ctx.fillRect(winX, 96, 120, 84);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(winX + 8, 104, 104, 68);
  ctx.fillStyle = '#3a1f0d';
  ctx.fillRect(winX + 56, 104, 6, 68);
  ctx.fillRect(winX + 8, 134, 104, 6);
  ctx.fillStyle = 'rgba(255, 217, 138, 0.16)';
  ctx.beginPath();
  ctx.moveTo(winX + 10, 180);
  ctx.lineTo(winX + 200, GROUND_Y);
  ctx.lineTo(winX + 330, GROUND_Y);
  ctx.lineTo(winX + 110, 180);
  ctx.closePath();
  ctx.fill();
  // Hanging tools: a shovel and a coiled rope.
  for (let x = -((camX * 0.4) % 420) + 180; x < VIEW_W; x += 420) {
    ctx.strokeStyle = '#3a1f0d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 194);
    ctx.lineTo(x, 268);
    ctx.stroke();
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath();
    ctx.ellipse(x, 284, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 64, 236, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Hay bales resting on the barn floor.
  for (let x = -((camX * 0.55) % 520) + 60; x < VIEW_W + 120; x += 520) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 16, 58, 20, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 14, 50, 16, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a37c1a';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 18, GROUND_Y - 30);
      ctx.lineTo(x + i * 20, GROUND_Y - 12);
      ctx.stroke();
    }
  }
  // Hanging lanterns.
  for (let x = -((camX * 0.5) % 340) + 120; x < VIEW_W; x += 340) {
    ctx.strokeStyle = '#3a1f0d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 78);
    ctx.lineTo(x, 108);
    ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.arc(x, 122, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 183, 3, 0.3)';
    ctx.beginPath();
    ctx.arc(x, 122, 30, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKitchenWall(ctx, camX) {
  ctx.fillStyle = '#f3d9b0';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#e8b98a';
  for (let y = 0; y < GROUND_Y; y += 56) {
    ctx.fillRect(0, y, VIEW_W, 3);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let x = -((camX * 0.3) % 56); x < VIEW_W; x += 56) {
    ctx.fillRect(x, 0, 3, GROUND_Y);
  }
  // Window with the forest outside — the way out.
  const wx = VIEW_W - 300;
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(wx - 12, 90, 224, 184);
  ctx.fillStyle = '#bfe3a8';
  ctx.fillRect(wx, 102, 200, 160);
  ctx.fillStyle = '#5d8a38';
  ctx.beginPath();
  ctx.moveTo(wx + 20, 262);
  ctx.lineTo(wx + 60, 160);
  ctx.lineTo(wx + 100, 262);
  ctx.moveTo(wx + 110, 262);
  ctx.lineTo(wx + 150, 150);
  ctx.lineTo(wx + 190, 262);
  ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(wx + 96, 102, 8, 160);
  ctx.fillRect(wx, 178, 200, 8);
  // Label on a dark pill so it reads on the pale kitchen wall — the
  // old plain white text vanished into the cream tiles.
  ctx.fillStyle = 'rgba(43, 24, 8, 0.85)';
  ctx.beginPath();
  ctx.roundRect(wx - 14, 276, 150, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('FREEDOM →', wx - 6, 300);
}

function drawGround(ctx, stageId, camX) {
  if (stageId === 3) {
    // Checkered kitchen floor.
    for (let i = 0; i < 22; i++) {
      const x = i * 64 - (camX % 64);
      ctx.fillStyle = i % 2 === 0 ? '#e8dcc8' : '#c9a37e';
      ctx.fillRect(x, GROUND_Y, 64, VIEW_H - GROUND_Y);
    }
    ctx.fillStyle = '#a4713f';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    return;
  }
  ctx.fillStyle = stageId === 1 ? PALETTE.grass : '#6b4a26';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stageId === 1 ? PALETTE.grassDark : '#54371c';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = PALETTE.dirt;
  ctx.fillRect(0, GROUND_Y + 46, VIEW_W, VIEW_H - GROUND_Y - 46);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -((camX * 0.7) % 130); x < VIEW_W; x += 130) {
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 70, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTurkey(ctx, t, time) {
  if (t.hidden) return; // Hidden turkeys are invisible — that is the point.
  const sx = t.x;
  const sy = t.y;
  const bob = Math.sin(t.runCycle) * (t.onGround ? 3 : 0);
  const blink = t.invuln > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(sx, sy + bob);
  if (blink) ctx.globalAlpha = 0.35;
  const squashY = 1 - t.squash * 0.35;
  const squashX = 1 + t.squash * 0.3;
  ctx.scale(t.facing * squashX, squashY);

  // Tail fan — five feathers.
  const tailColors = [PALETTE.featherRed, PALETTE.featherOrange, PALETTE.featherGold, PALETTE.featherGreen, PALETTE.featherBrown];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(a);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-14, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-26, 0, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs — scissor while running.
  const legSwing = t.onGround ? Math.sin(t.runCycle) * 10 : 6;
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -30, 32, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(6, -24, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, -30, 16, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Head + beak + wattle.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -56, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(36, -58);
  ctx.lineTo(50, -53);
  ctx.lineTo(36, -49);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(32, -46, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Panicked eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30, -60, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(31.5, -60, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Dash trail feathers.
  if (t.dashTimer > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(-44 - i * 14, -30 + (i % 2) * 8, 8, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawVisionCone(ctx, f) {
  const cx = f.x;
  const cy = f.y - f.height * 0.65;
  const baseAngle = f.facing > 0 ? 0 : Math.PI;
  const color = f.state === FARMER_STATE.CHASE
    ? 'rgba(230, 57, 70, 0.42)'
    : f.state === FARMER_STATE.SUSPICIOUS
      ? 'rgba(255, 183, 3, 0.55)'
      : 'rgba(255, 230, 109, 0.34)';
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, f.coneRange, baseAngle - f.coneHalfAngle, baseAngle + f.coneHalfAngle);
  ctx.closePath();
  ctx.fill();
  // A crisp edge so the cone still reads against a bright dawn sky —
  // the old fill-only cone nearly disappeared on the title screen.
  ctx.strokeStyle = f.state === FARMER_STATE.CHASE
    ? 'rgba(230, 57, 70, 0.65)'
    : 'rgba(255, 183, 3, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, f.coneRange, baseAngle - f.coneHalfAngle, baseAngle + f.coneHalfAngle);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, f, time) {
  const sx = f.x;
  const sy = f.y;
  drawVisionCone(ctx, f);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(f.facing, 1);
  const stumbling = f.state === FARMER_STATE.STUMBLE;
  if (stumbling) ctx.rotate(0.5);
  const walkSwing = Math.sin(f.walkCycle) * (f.state === FARMER_STATE.CHASE ? 12 : 7);

  // Legs (overalls).
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + walkSwing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - walkSwing, 0);
  ctx.stroke();

  // Body: shirt + overalls + apron.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.beginPath();
  ctx.roundRect(-20, -92, 40, 44, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-16, -66, 32, 18);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(-14, -62, 28, 22);

  // Arms — one holds a pitchfork when chasing.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -84);
  ctx.lineTo(26 + (f.state === FARMER_STATE.CHASE ? 6 : 0), -58);
  ctx.stroke();
  if (f.state === FARMER_STATE.CHASE || f.state === FARMER_STATE.SUSPICIOUS) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(30, -100);
    ctx.lineTo(30, -30);
    ctx.stroke();
    // Crossbar joins the three tines into one tool — without it the
    // tines read as three floating lines.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, -100);
    ctx.lineTo(38, -100);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.knifeSteel;
    ctx.lineWidth = 3;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(30 + dx, -100);
      ctx.lineTo(30 + dx, -116);
      ctx.stroke();
    }
  }

  // Head + straw hat + moustache.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(4, -104, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(4, -114, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -116, 12, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(10, -98, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(12, -106, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // "?" / "!" above the head.
  if (f.state === FARMER_STATE.SUSPICIOUS || f.state === FARMER_STATE.CHASE) {
    const mark = f.state === FARMER_STATE.CHASE ? '!' : '?';
    const pulse = 1 + Math.sin(time * 10) * 0.12;
    ctx.save();
    ctx.translate(sx, sy - f.height - 34);
    ctx.scale(pulse, pulse);
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(60,20,0,0.9)';
    ctx.strokeText(mark, 0, 0);
    ctx.fillStyle = f.state === FARMER_STATE.CHASE ? '#e63946' : '#ffb703';
    ctx.fillText(mark, 0, 0);
    ctx.restore();
    ctx.textAlign = 'left';
  }
  if (stumbling) {
    ctx.save();
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe66d';
    ctx.fillText('✦ ✦', sx, sy - f.height - 20);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

function drawHideout(ctx, h, time, camX) {
  // h.x is a world coordinate (the caller already translated by -camX);
  // screenX is only used for the label edge-guard below.
  const sx = h.x;
  const screenX = h.x - camX;
  const shakeX = h.shake > 0 ? Math.sin(time * 40) * 3 * h.shake : 0;
  ctx.save();
  ctx.translate(sx + shakeX, GROUND_Y);
  if (h.kind === 'hay') {
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(0, -26, 52, 30, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(0, -24, 46, 26, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a37c1a';
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 12, -44);
      ctx.lineTo(i * 14, -18);
      ctx.stroke();
    }
  } else if (h.kind === 'crate') {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(-34, -56, 68, 56);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(-34, -56, 68, 56);
    ctx.beginPath();
    ctx.moveTo(-34, -56);
    ctx.lineTo(34, 0);
    ctx.moveTo(34, -56);
    ctx.lineTo(-34, 0);
    ctx.stroke();
  } else if (h.kind === 'barrel') {
    ctx.fillStyle = '#7a4a2b';
    ctx.beginPath();
    ctx.ellipse(0, -30, 30, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(-30, -44, 60, 10);
    ctx.fillRect(-30, -18, 60, 10);
  } else {
    ctx.fillStyle = '#4a7c2f';
    ctx.beginPath();
    ctx.arc(-16, -18, 22, 0, Math.PI * 2);
    ctx.arc(14, -22, 26, 0, Math.PI * 2);
    ctx.arc(0, -34, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!h.checked && screenX > 70 && screenX < 1210) {
    // Dark pill + yellow text: the old pale-yellow label vanished
    // inside the farmer's yellow vision cone. Never draw the label
    // half off-screen — a sliced "DE ↓" was the old kitchen shot's
    // tell that the frame was staged carelessly.
    ctx.fillStyle = 'rgba(43, 24, 8, 0.85)';
    ctx.beginPath();
    ctx.roundRect(-34, -84, 68, 24, 9);
    ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', 0, -67);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function drawPickup(ctx, item, time) {
  const bobY = Math.sin(time * 3 + item.bob) * 5;
  const x = item.x;
  const y = item.y + bobY;
  ctx.save();
  ctx.translate(x, y);
  // A just-grabbed pickup swells and fades instead of blinking out.
  if (item.pop > 0) {
    const s = 1 + (0.22 - item.pop) * 2.2;
    ctx.scale(s, s);
    ctx.globalAlpha = Math.min(1, item.pop / 0.22);
  }
  if (item.kind === 'corn') {
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4a017';
    for (let r = -1; r <= 1; r++) {
      ctx.fillRect(-8, r * 10 - 2, 16, 2);
    }
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(0, 26);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === 'pumpkin') {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c95e0f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#27ae60';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(4, -24, 10, -22);
    ctx.stroke();
  } else {
    // Golden feather — rare, worth the risk.
    const glow = 0.5 + Math.sin(time * 5) * 0.3;
    ctx.fillStyle = `rgba(241, 196, 15, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b7950b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(0, -16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.kind === 'slide' ? k.y : k.y + k.h / 2);
  ctx.rotate(k.angle);
  ctx.fillStyle = PALETTE.knifeSteel;
  ctx.beginPath();
  ctx.moveTo(-k.w / 2, -7);
  ctx.lineTo(k.w / 2 - 12, -7);
  ctx.lineTo(k.w / 2, 0);
  ctx.lineTo(k.w / 2 - 12, 7);
  ctx.lineTo(-k.w / 2, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-k.w / 2 - 12, -6, 14, 12);
  ctx.restore();
}

function drawOven(ctx, o, time) {
  const sx = o.x;
  ctx.save();
  ctx.translate(sx, GROUND_Y);
  // Body.
  ctx.fillStyle = PALETTE.ovenRed;
  ctx.beginPath();
  ctx.roundRect(-o.w / 2, -o.h, o.w, o.h, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenDark;
  ctx.fillRect(-o.w / 2 + 12, -o.h + 52, o.w - 24, 66);
  // Warning: the oven rattles and smokes before it bursts.
  if (o.warn) {
    const puff = Math.sin(time * 6) * 2;
    ctx.fillStyle = 'rgba(200,200,200,0.7)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-40 + i * 40 + puff, -o.h - 14 - i * 8, 8 + i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!!', 0, -o.h - 34);
    ctx.textAlign = 'left';
  }
  // Flame burst to the left.
  if (o.burst) {
    const fl = 150 + Math.sin(time * 30) * 30;
    const g = ctx.createLinearGradient(-o.w / 2, 0, -o.w / 2 - fl, 0);
    g.addColorStop(0, PALETTE.flameCore);
    g.addColorStop(0.6, PALETTE.flame);
    g.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-o.w / 2 + 10, -o.h + 58);
    ctx.lineTo(-o.w / 2 - fl, -o.h + 78);
    ctx.lineTo(-o.w / 2 - fl * 0.7, -o.h + 96);
    ctx.lineTo(-o.w / 2 + 10, -o.h + 112);
    ctx.closePath();
    ctx.fill();
  }
  // Hot glow inside the door.
  ctx.fillStyle = o.burst ? PALETTE.flameCore : 'rgba(255, 159, 28, 0.55)';
  ctx.fillRect(-o.w / 2 + 18, -o.h + 58, o.w - 36, 54);
  ctx.fillStyle = '#3a1f0d';
  ctx.fillRect(-o.w / 2 + 18, -o.h + 58, o.w - 36, 6);
  ctx.fillRect(-o.w / 2 + 18, -o.h + 106, o.w - 36, 6);
  // Dials + "OVEN" label.
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', 0, -o.h + 34);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawTile(ctx, tile) {
  ctx.save();
  ctx.translate(tile.x, GROUND_Y);
  if (tile.hot) {
    ctx.fillStyle = 'rgba(255, 80, 20, 0.85)';
    ctx.fillRect(-tile.w / 2, -8, tile.w, 8);
    ctx.fillStyle = PALETTE.flameCore;
    for (let i = -2; i <= 2; i++) {
      const h = 14 + Math.sin(Date.now() / 90 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(i * 18 - 6, -8);
      ctx.lineTo(i * 18, -8 - h);
      ctx.lineTo(i * 18 + 6, -8);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 159, 28, 0.35)';
    ctx.fillRect(-tile.w / 2, -8, tile.w, 8);
  }
  ctx.restore();
}

function drawFork(ctx, fork) {
  ctx.save();
  ctx.translate(fork.x, GROUND_Y);
  // A pitchfork stuck in the barn floor: thick wooden shaft, a
  // crossbar joining the tines, and a tuft of hay at its base — the old
  // version was three bare steel lines that read as a floating "III".
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -fork.h + 12);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -fork.h + 14);
  ctx.lineTo(16, -fork.h + 14);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.knifeSteel;
  ctx.lineWidth = 4;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(dx, -fork.h + 14);
    ctx.lineTo(dx, -fork.h);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(0, -4, 26, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillStyle = p.color;
    if (p.kind === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawBirds(ctx, camX, time) {
  // Distant birds crossing the dawn sky, slow parallax so the top
  // two-thirds of the frame stops reading as empty orange.
  ctx.strokeStyle = 'rgba(90, 40, 10, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 260 + 140 - camX * 0.12 + time * 12) % 1500) - 110;
    const by = 90 + (i % 3) * 55 + Math.sin(time * 1.4 + i * 2.1) * 8;
    const flap = Math.sin(time * 6 + i * 1.7) * 4;
    const s = 0.8 + (i % 2) * 0.3;
    ctx.beginPath();
    ctx.moveTo(bx - 12 * s, by - flap);
    ctx.quadraticCurveTo(bx, by + 4, bx, by);
    ctx.quadraticCurveTo(bx, by + 4, bx + 12 * s, by - flap);
    ctx.stroke();
  }
}

function drawWorld(ctx, world) {
  const camX = world.cameraX;
  const stageId = world.stage.id;
  ctx.fillStyle = skyGradient(ctx, stageId);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (stageId === 1) {
    drawSun(ctx, 1050 - camX * 0.05, 110);
    drawCloud(ctx, 300 - camX * 0.1, 120, 1);
    drawCloud(ctx, 800 - camX * 0.15, 80, 0.8);
    drawCloud(ctx, 1200 - camX * 0.08, 170, 1.1);
    drawCloud(ctx, 80 - camX * 0.12, 230, 0.7);
    drawCloud(ctx, 1050 - camX * 0.06, 260, 0.9);
    drawBirds(ctx, camX, world.time);
  }
  if (stageId === 2) drawBarnWall(ctx, camX);
  if (stageId === 3) drawKitchenWall(ctx, camX);
  drawGround(ctx, stageId, camX);
  if (stageId === 1) drawFence(ctx, camX);

  ctx.save();
  ctx.translate(-camX, 0);
  for (const h of world.pickups.hideouts) drawHideout(ctx, h, world.time, camX);
  for (const item of world.pickups.items) {
    if (!item.taken || item.pop > 0) drawPickup(ctx, item, world.time);
  }
  for (const tile of world.hazards.tiles) drawTile(ctx, tile);
  for (const fork of world.hazards.forks) drawFork(ctx, fork);
  for (const oven of world.hazards.ovens) drawOven(ctx, oven, world.time);
  for (const k of world.hazards.knives) drawKnife(ctx, k);
  drawFarmer(ctx, world.farmer, world.time);
  drawTurkey(ctx, world.turkey, world.time);
  // Leaves and feathers both live in world coordinates.
  drawParticles(ctx, world.particles);
  ctx.restore();
}

function bigText(ctx, text, y, size, color, stroke = 'rgba(60,20,0,0.9)') {
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = size / 5;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, VIEW_W / 2, y);
  ctx.fillStyle = color;
  ctx.fillText(text, VIEW_W / 2, y);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world) {
  // A calm farmyard behind the title, turkey hero front and center.
  const demo = world;
  drawWorld(ctx, demo);
  ctx.fillStyle = 'rgba(60, 20, 0, 0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  bigText(ctx, 'GOBBLE & HIDE', 150, 84, '#ffe66d');
  bigText(ctx, 'The Great Thanksgiving Escape', 205, 32, '#fff3d6');
  ctx.save();
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('A turkey. A farmer. An oven. One way out — 300 m to freedom.', VIEW_W / 2, 250);
  ctx.restore();

  // Hero turkey, big, standing on a little grass mound.
  ctx.save();
  ctx.fillStyle = '#5d8a38';
  ctx.beginPath();
  ctx.ellipse(VIEW_W / 2, 552, 170, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(VIEW_W / 2, 540);
  ctx.scale(2.4, 2.4);
  const hero = { ...world.turkey, x: 0, y: 0, facing: 1, runCycle: 0.6, squash: 0, invuln: 0, dashTimer: 0, hidden: false };
  drawTurkey(ctx, hero, world.time);
  ctx.restore();

  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) bigText(ctx, 'PRESS SPACE OR CLICK TO RUN', 580, 34, '#ffffff');
  ctx.save();
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('← → / A D move    SPACE jump    ↓ / S hide in hay    SHIFT dash    P pause    M mute', VIEW_W / 2, 628);
  ctx.fillText(`Best score ${world.best.score}   •   Best distance ${world.best.distance} m   •   3 stages: Farmyard → Barn → Kitchen`, VIEW_W / 2, 660);
  ctx.restore();
}

function statLine(ctx, label, value, y) {
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffb703';
  ctx.fillText(label, VIEW_W / 2 - 20, y);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(String(value), VIEW_W / 2 + 20, y);
}

function drawEscaped(ctx, world) {
  ctx.fillStyle = '#2d5a27';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Forest backdrop.
  ctx.fillStyle = '#3f7a33';
  for (let i = 0; i < 14; i++) {
    const x = i * 100 - 40;
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.lineTo(x + 50, 300 + (i % 3) * 40);
    ctx.lineTo(x + 100, 720);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 230, 109, 0.25)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Confetti leaves.
  for (const p of world.particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  bigText(ctx, 'ESCAPED!', 150, 92, '#ffe66d');
  bigText(ctx, 'The feast is cancelled.', 210, 36, '#fff3d6');
  // Hero turkey standing on a grass mound in the forest clearing.
  ctx.save();
  ctx.fillStyle = '#2d5a27';
  ctx.beginPath();
  ctx.ellipse(VIEW_W / 2, 448, 160, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(VIEW_W / 2, 436);
  ctx.scale(2.2, 2.2);
  const hero = { ...world.turkey, x: 0, y: 0, facing: 1, runCycle: 0.4, squash: 0, invuln: 0, dashTimer: 0, hidden: false };
  drawTurkey(ctx, hero, world.time);
  ctx.restore();
  statLine(ctx, 'SCORE', world.score, 500);
  statLine(ctx, 'DISTANCE', `${Math.floor(world.distanceM)} m`, 536);
  statLine(ctx, 'TIME', formatTime(world.time), 572);
  statLine(ctx, 'GOLDEN FEATHERS', world.stats.feather, 608);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) bigText(ctx, 'PRESS SPACE TO RUN AGAIN', 668, 30, '#ffffff');
}

function drawCaught(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = 'rgba(40, 8, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const reason = world.caughtReason === 'farmer'
    ? 'The farmer grabbed you!'
    : world.caughtReason === 'haystack'
      ? 'Found hiding in the hay!'
      : world.caughtReason === 'oven'
        ? 'The oven got you!'
        : 'Caught for dinner…';
  bigText(ctx, 'CAUGHT!', 170, 88, '#ff6b5e');
  bigText(ctx, reason, 230, 34, '#fff3d6');
  statLine(ctx, 'SCORE', world.score, 330);
  statLine(ctx, 'DISTANCE', `${Math.floor(world.distanceM)} m of ${ESCAPE_DISTANCE_M} m`, 366);
  statLine(ctx, 'TIME', formatTime(world.time), 402);
  statLine(ctx, 'BEST SCORE', world.best.score, 438);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) bigText(ctx, 'PRESS SPACE TO TRY AGAIN', 540, 30, '#ffffff');
  ctx.save();
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Tip: hide in the hay when the farmer turns "?" — and dash past the oven.', VIEW_W / 2, 590);
  ctx.restore();
}

function drawPaused(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = 'rgba(30, 15, 5, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'PAUSED', 300, 72, '#ffe66d');
  bigText(ctx, 'Press P or SPACE to keep running', 380, 28, '#fff3d6');
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  switch (world.screen) {
    case SCREEN.TITLE:
      drawTitle(ctx, world);
      break;
    case SCREEN.ESCAPED:
      drawEscaped(ctx, world);
      break;
    case SCREEN.CAUGHT:
      drawCaught(ctx, world);
      break;
    case SCREEN.PAUSED:
      drawPaused(ctx, world);
      break;
    default:
      drawWorld(ctx, world);
      drawHUD(ctx, world);
      break;
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(230, 57, 70, ${world.flash * 0.9})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.restore();
}
