// loop.js — requestAnimationFrame loop with a fixed 1/120s accumulator step.
export const FIXED_DT = 1 / 120;
const MAX_FRAME = 0.25; // clamp long tab-switch gaps
const MAX_STEPS = 30;

export function startLoop(step, render) {
  let last = performance.now();
  let acc = 0;
  let raf = 0;
  let running = true;

  const frame = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    let elapsed = (now - last) / 1000;
    last = now;
    if (elapsed > MAX_FRAME) elapsed = MAX_FRAME;
    if (elapsed < 0) elapsed = 0;
    acc += elapsed;
    let n = 0;
    while (acc >= FIXED_DT && n < MAX_STEPS) {
      step(FIXED_DT);
      acc -= FIXED_DT;
      n++;
    }
    if (n === MAX_STEPS) acc = 0; // drop backlog rather than spiral
    render();
  };
  raf = requestAnimationFrame(frame);
  return {
    stop() { running = false; cancelAnimationFrame(raf); },
  };
}
