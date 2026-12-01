// KEBUN MUSIM — input: mouse clicks and keyboard, mapped onto garden rules.
// Hit-testing reuses the same rectangles render.js draws, so what you see
// is exactly what you can click.
'use strict';

// Which plot (if any) sits under a canvas point.
function plotAt(x, y) {
  for (let b = 0; b < BEDS; b++) {
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const r = plotRect(b, p);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return { bed: b, plot: p };
      }
    }
  }
  return null;
}

// Which seed packet (if any) sits under a canvas point.
function seedAt(x, y) {
  const s = LAYOUT.seeds;
  if (y < s.y || y > s.y + 128) return null;
  let px = s.x;
  for (const crop of CROPS) {
    if (x >= px && x < px + 120) return crop.id;
    px += 128;
  }
  return null;
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function actionAt(x, y) {
  const a = LAYOUT.actions;
  if (inRect(x, y, { x: a.x, y: a.y, w: 240, h: 40 })) return 'sell';
  if (inRect(x, y, { x: a.x, y: a.y + 48, w: 240, h: 40 })) return 'endday';
  if (inRect(x, y, { x: a.x, y: a.y + 96, w: 116, h: 32 })) return 'help';
  if (inRect(x, y, { x: a.x + 124, y: a.y + 96, w: 116, h: 32 })) return 'mute';
  return null;
}

function toolAt(x, y) {
  const t = LAYOUT.tools;
  if (inRect(x, y, { x: t.x, y: t.y, w: 140, h: 128 })) return 'can';
  return null;
}

// One click: returns a short tag of what happened, for sounds in main.js.
function click(g, x, y) {
  if (g.help) { g.help = false; return 'click'; }
  if (g.over) return 'click'; // R restarts (handled in keydown)
  const well = LAYOUT.well;
  if (inRect(x, y, well)) {
    if (refill(g)) return 'water';
    return 'error';
  }
  const act = actionAt(x, y);
  if (act === 'sell') {
    const n = sellAll(g);
    return n > 0 ? 'coin' : 'error';
  }
  if (act === 'endday') { endDay(g); return 'day'; }
  if (act === 'help') { g.help = true; return 'click'; }
  if (act === 'mute') { g.muted = !g.muted; say(g, g.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.'); return 'click'; }
  if (toolAt(x, y) === 'can') {
    g.tool = 'can';
    say(g, 'Penyiram di tangan — klik tanaman untuk menyiram.');
    return 'click';
  }
  const seed = seedAt(x, y);
  if (seed) {
    if ((g.seeds[seed] || 0) > 0) {
      g.selectedSeed = seed;
      g.tool = 'seed:' + seed;
      say(g, CROP_BY_ID[seed].name + ' dipilih. Klik bedeng kosong untuk menanam.');
      return 'click';
    }
    return buySeed(g, seed) ? 'coin' : 'error';
  }
  const hit = plotAt(x, y);
  if (hit) {
    const plot = g.plots[hit.bed][hit.plot];
    if (plot.crop && isRipe(plot)) {
      if (harvest(g, hit.bed, hit.plot)) return 'harvest';
      return 'error';
    }
    if (g.tool === 'can') {
      if (water(g, hit.bed, hit.plot)) return 'water';
      return 'error';
    }
    if (g.tool.indexOf('seed:') === 0) {
      if (plant(g, hit.bed, hit.plot)) return 'plant';
      return 'error';
    }
  }
  return 'none';
}

// Hover state for highlights: plot, seed, action or nothing.
function hoverAt(x, y) {
  const hit = plotAt(x, y);
  if (hit) return hit;
  const act = actionAt(x, y);
  if (act) return { action: act };
  return null;
}

// Keyboard shortcuts. Returns a tag like click() does.
function key(g, code) {
  if (code === 'KeyR' && g.over) {
    // Restart a finished year.
    const fresh = newGarden();
    const keepMuted = g.muted;
    Object.keys(g).forEach((k) => delete g[k]);
    Object.assign(g, fresh);
    g.muted = keepMuted;
    say(g, 'Musim semi baru! Tanam benih, siram tiap hari, panen dan jual.');
    return 'day';
  }
  if (g.help) {
    if (code === 'KeyH' || code === 'Escape' || code === 'Space') g.help = false;
    return 'click';
  }
  if (code === 'Space') { if (!g.over) { endDay(g); return 'day'; } return 'none'; }
  if (code === 'KeyJ') {
    const n = sellAll(g);
    return n > 0 ? 'coin' : 'error';
  }
  if (code === 'KeyQ') {
    g.tool = 'can';
    say(g, 'Penyiram di tangan — klik tanaman untuk menyiram.');
    return 'click';
  }
  if (code === 'KeyR') {
    if (refill(g)) return 'water';
    return 'error';
  }
  if (code === 'KeyH') { g.help = true; return 'click'; }
  if (code === 'KeyM') { g.muted = !g.muted; return 'click'; }
  for (const crop of CROPS) {
    if (code === 'Digit' + crop.key) {
      if ((g.seeds[crop.id] || 0) > 0) {
        g.selectedSeed = crop.id;
        g.tool = 'seed:' + crop.id;
        say(g, crop.name + ' dipilih. Klik bedeng kosong untuk menanam.');
        return 'click';
      }
      return buySeed(g, crop.id) ? 'coin' : 'error';
    }
  }
  return 'none';
}
