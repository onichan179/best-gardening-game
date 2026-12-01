// KEBUN MUSIM — main: wire the canvas, the loop and the sounds together.
// Reads ?shot=<name> for screenshot mode, ?seed=<n> is accepted and ignored
// (the garden is hand-placed in shot mode; live play needs no seed).
'use strict';

(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const g = newGarden();
  const ui = { hover: null, mouse: { x: -100, y: -100 } };

  // Test hook: Playwright reads window.GARDEN_TEST to check the real state.
  window.GARDEN_TEST = { garden: g, ui: ui };

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) applyShot(g, shot);

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  function playSound(tag) {
    if (tag === 'plant') sfxPlant(g);
    else if (tag === 'water') sfxWater(g);
    else if (tag === 'harvest') sfxHarvest(g);
    else if (tag === 'coin') sfxCoin(g);
    else if (tag === 'day') sfxDay(g);
    else if (tag === 'error') sfxError(g);
    else if (tag === 'click') sfxClick(g);
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    ui.mouse = p;
    ui.hover = hoverAt(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouse = { x: -100, y: -100 };
    ui.hover = null;
  });
  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    playSound(click(g, p.x, p.y));
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') e.preventDefault();
    playSound(key(g, e.code));
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const wasOver = g.over;
    tick(g, dt);
    if (g.over && !wasOver) sfxDay(g);
    render(ctx, g, ui);
    requestAnimationFrame(frame);
  }
  render(ctx, g, ui);
  requestAnimationFrame(frame);
})();
