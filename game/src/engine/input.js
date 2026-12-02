// input.js — keyboard + mouse state: held keys, per-frame pressed keys, canvas-space mouse.
export const input = {
  keys: new Set(),
  pressed: new Set(),
  mouse: { x: 640, y: 400, down: false },
};

let attached = null;

export function attachInput(canvas) {
  if (attached === canvas) return;
  attached = canvas;

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouse.down = false;
  });

  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    const sx = canvas.width / Math.max(1, r.width);
    const sy = canvas.height / Math.max(1, r.height);
    input.mouse.x = (e.clientX - r.left) * sx;
    input.mouse.y = (e.clientY - r.top) * sy;
  };
  canvas.addEventListener('mousemove', toGame);
  canvas.addEventListener('mousedown', (e) => {
    toGame(e);
    input.mouse.down = true;
    input.pressed.add('MouseDown');
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

export function keyDown(code) {
  return input.keys.has(code);
}

export function wasPressed(code) {
  return input.pressed.has(code);
}

export function clearPressed() {
  input.pressed.clear();
}
