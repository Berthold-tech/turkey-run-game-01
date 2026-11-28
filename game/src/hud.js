// The HUD: score, distance, lives, stage and the escape progress bar,
// drawn on the canvas so it shows up identically in screenshots.

import { VIEW_W, PALETTE, ESCAPE_DISTANCE_M } from './config.js';
import { formatTime } from './world.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 230, 109, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawHUD(ctx, world) {
  const t = world.turkey;
  ctx.save();
  ctx.textBaseline = 'middle';

  // Top-left: score + distance.
  panel(ctx, 16, 14, 300, 64);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('SCORE', 32, 32);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(String(world.score), 32, 58);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('DISTANCE', 168, 32);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(world.distanceM)} m`, 168, 58);

  // Top-right: lives + mute + time.
  panel(ctx, VIEW_W - 316, 14, 300, 64);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('LIVES', VIEW_W - 300, 32);
  for (let i = 0; i < 3; i++) {
    const hx = VIEW_W - 300 + i * 34;
    drawHeart(ctx, hx, 54, i < world.lives);
  }
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('TIME', VIEW_W - 186, 32);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(formatTime(world.time), VIEW_W - 186, 58);

  // Bottom: stage + progress bar from farmyard to freedom.
  const barX = 16;
  const barW = VIEW_W - 32;
  panel(ctx, barX, 656, barW, 50);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`STAGE ${world.stage.id}/3 — ${world.stage.name}`, 32, 682);
  const trackX = 268;
  const trackW = barW - 268 - 120;
  const trackY = 672;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(trackX, trackY, trackW, 14, 7);
  ctx.fill();
  const frac = Math.min(1, world.distanceM / ESCAPE_DISTANCE_M);
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.roundRect(trackX, trackY, Math.max(14, trackW * frac), 14, 7);
  ctx.fill();
  // Stage ticks.
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (const m of [100, 200]) {
    const tx = trackX + (trackW * m) / ESCAPE_DISTANCE_M;
    ctx.fillRect(tx - 1, trackY - 3, 2, 20);
  }
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FREEDOM →', trackX + trackW + 10, 682);

  // Dash cooldown pip, bottom-right above the bar.
  if (t.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W - 190, 612, 160, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.roundRect(VIEW_W - 190, 612, 160 * (1 - t.dashCooldown / 1.1), 10, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('DASH recharging…', VIEW_W - 190, 600);
  } else {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W - 196, 592, 172, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('DASH ready — SHIFT', VIEW_W - 186, 604);
  }

  // Center banner (stage clear / run).
  if (world.banner && world.bannerTime > 0) {
    const alpha = Math.min(1, world.bannerTime);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(60, 20, 0, 0.85)';
    ctx.strokeText(world.banner, VIEW_W / 2, 150);
    ctx.fillStyle = PALETTE.banner;
    ctx.fillText(world.banner, VIEW_W / 2, 150);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  // Small toast message under the banner.
  if (world.message && world.messageTime > 0) {
    const alpha = Math.min(1, world.messageTime);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(60, 20, 0, 0.85)';
    ctx.strokeText(world.message, VIEW_W / 2, 200);
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(world.message, VIEW_W / 2, 200);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

export function drawHeart(ctx, cx, cy, full) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1.15, 1.15);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -2, -8, -12, 0, -5);
  ctx.bezierCurveTo(8, -12, 12, -2, 0, 8);
  ctx.closePath();
  ctx.fillStyle = full ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
