// Boot + fixed-step loop. In normal play the loop reads input, steps
// the world at 1/60 s and renders every frame. With ?shot= the world is
// staged once, painted synchronously, and window.__shotReady is raised
// for headless screenshot capture.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, startRun, stepWorld, SCREEN } from './world.js';
import { createInput, INPUT } from './input.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const audio = createAudio();
const input = createInput(canvas);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function loadBest() {
  try {
    const raw = window.localStorage.getItem('gobble-hide-best');
    if (raw) return JSON.parse(raw);
  } catch {
    // Storage may be blocked; the game plays fine without it.
  }
  return { score: 0, distance: 0 };
}

function saveBest(best) {
  try {
    window.localStorage.setItem('gobble-hide-best', JSON.stringify(best));
  } catch {
    // Ignore — best score is a nicety, not a requirement.
  }
}

let world;
if (shotName) {
  // Deterministic staging: simulate, paint once, signal readiness.
  world = stageShot(window.location.search);
  render(ctx, world);
  render(ctx, world);
  window.__world = world;
  window.__shotReady = true;
} else {
  world = createWorld(1);
  world.best = loadBest();
  window.__world = world;

  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;

    const held = input.heldBits();
    const pressed = input.consumePressed();

    if (pressed & INPUT.MUTE) {
      world.muted = !world.muted;
      audio.setMuted(world.muted);
    }

    if (world.screen === SCREEN.TITLE) {
      world.time += dt;
      if (pressed & (INPUT.CONFIRM | INPUT.JUMP)) {
        audio.unlock();
        audio.startMusic();
        audio.gobble();
        startRun(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.screen === SCREEN.PLAY) {
      if (pressed & INPUT.PAUSE) {
        world.screen = SCREEN.PAUSED;
        audio.stopHeartbeat();
      } else {
        while (acc >= STEP) {
          stepWorld(world, held | pressed, STEP, audio);
          acc -= STEP;
        }
        if (world.screen === SCREEN.ESCAPED || world.screen === SCREEN.CAUGHT) {
          saveBest(world.best);
        }
      }
    } else if (world.screen === SCREEN.PAUSED) {
      if (pressed & (INPUT.PAUSE | INPUT.CONFIRM | INPUT.JUMP)) {
        world.screen = SCREEN.PLAY;
        if (world.farmer.state === 'chase') audio.startHeartbeat();
      }
    } else if (world.screen === SCREEN.ESCAPED || world.screen === SCREEN.CAUGHT) {
      world.time += dt;
      if (pressed & (INPUT.CONFIRM | INPUT.JUMP)) {
        audio.unlock();
        audio.startMusic();
        startRun(world, (Math.random() * 1e9) | 0);
      }
    }

    // Keep the screen-reader status line in sync with the screen.
    const label = world.screen === SCREEN.TITLE
      ? 'Gobble and Hide: title screen. Press space to run.'
      : world.screen === SCREEN.PLAY
        ? `Playing. Score ${world.score}, distance ${Math.floor(world.distanceM)} meters, ${world.lives} lives, stage ${world.stage.id} of 3.`
        : world.screen === SCREEN.ESCAPED
          ? `Escaped! Score ${world.score}. Press space to run again.`
          : world.screen === SCREEN.CAUGHT
            ? `Caught. Score ${world.score}. Press space to try again.`
            : 'Paused.';
    if (statusEl.textContent !== label) statusEl.textContent = label;

    render(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
