// Keyboard + pointer input, reduced to a small set of held/pressed bits
// the world consumes once per fixed step.

export const INPUT = {
  LEFT: 1,
  RIGHT: 2,
  JUMP: 4,
  HIDE: 8,
  DASH: 16,
  CONFIRM: 32,
  PAUSE: 64,
  MUTE: 128,
};

const KEYMAP = {
  ArrowLeft: INPUT.LEFT,
  KeyA: INPUT.LEFT,
  ArrowRight: INPUT.RIGHT,
  KeyD: INPUT.RIGHT,
  ArrowUp: INPUT.JUMP,
  KeyW: INPUT.JUMP,
  Space: INPUT.JUMP,
  KeyJ: INPUT.JUMP,
  ArrowDown: INPUT.HIDE,
  KeyS: INPUT.HIDE,
  KeyC: INPUT.HIDE,
  ShiftLeft: INPUT.DASH,
  ShiftRight: INPUT.DASH,
  KeyK: INPUT.DASH,
  KeyX: INPUT.DASH,
  KeyL: INPUT.DASH,
  Enter: INPUT.CONFIRM,
  KeyF: INPUT.CONFIRM,
  KeyP: INPUT.PAUSE,
  Escape: INPUT.PAUSE,
  KeyM: INPUT.MUTE,
};

// Pointer steering zones (fractions of the canvas width): holding the
// left third runs left, the right third runs right, and a tap in the
// top half jumps — so the game is playable on a touch screen without
// any on-screen buttons.
const POINTER_LEFT_EDGE = 0.34;
const POINTER_RIGHT_EDGE = 0.66;
const POINTER_JUMP_Y = 0.5;

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerX = 0;
  let pointerY = 0;
  let pointerDown = false;
  let pointerJumped = false;

  function onKeyDown(e) {
    const bit = KEYMAP[e.code];
    if (bit === undefined) return;
    if (bit === INPUT.JUMP || bit === INPUT.CONFIRM) e.preventDefault();
    if (!held.has(bit)) pressed.add(bit);
    held.add(bit);
  }
  function onKeyUp(e) {
    const bit = KEYMAP[e.code];
    if (bit !== undefined) held.delete(bit);
  }
  function onPointerDown(e) {
    pointerDown = true;
    pointerJumped = false;
    const rect = canvas.getBoundingClientRect();
    pointerX = (e.clientX - rect.left) * (canvas.width / rect.width);
    pointerY = (e.clientY - rect.top) * (canvas.height / rect.height);
    pressed.add(INPUT.CONFIRM);
  }
  function onPointerMove(e) {
    if (!pointerDown) return;
    const rect = canvas.getBoundingClientRect();
    pointerX = (e.clientX - rect.left) * (canvas.width / rect.width);
    pointerY = (e.clientY - rect.top) * (canvas.height / rect.height);
    // A fresh press in the top half is a jump; dragging sideways only
    // steers, it never re-triggers the jump.
    if (!pointerJumped && pointerY < canvas.height * POINTER_JUMP_Y) {
      pointerJumped = true;
      pressed.add(INPUT.JUMP);
    }
  }
  function onPointerUp() {
    pointerDown = false;
  }
  function onBlur() {
    held.clear();
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  return {
    // Held bits right now (movement, hiding). Pointer steering counts
    // as held movement while the pointer is down.
    heldBits() {
      let bits = 0;
      for (const b of held) bits |= b;
      if (pointerDown) {
        const fx = pointerX / canvas.width;
        if (fx < POINTER_LEFT_EDGE) bits |= INPUT.LEFT;
        else if (fx > POINTER_RIGHT_EDGE) bits |= INPUT.RIGHT;
      }
      return bits;
    },
    // Bits pressed since the last consume (jump, dash, confirm...).
    consumePressed() {
      let bits = 0;
      for (const b of pressed) bits |= b;
      pressed.clear();
      return bits;
    },
    // Drop any queued presses — used when the screen changes so a stale
    // jump from the title screen cannot fire on the first play frame.
    clearPressed() {
      pressed.clear();
    },
    pointerDown: () => pointerDown,
    pointerX: () => pointerX,
  };
}
