// KEBUN MUSIM — render: everything the player sees, drawn on one canvas.
// HUD on top (title, coins, season calendar), four beds in the middle,
// seed shop + tool belt + well at the bottom. No images: plants, the
// watering can and the well are all vector shapes, so the game needs no
// asset files and the screenshots show its own art.
'use strict';

const FONT = '16px system-ui, sans-serif';
const FONT_BIG = 'bold 20px system-ui, sans-serif';
const FONT_TITLE = 'bold 24px system-ui, sans-serif';
const FONT_SMALL = '13px system-ui, sans-serif';

// Layout rectangles, shared with input.js hit-testing.
const LAYOUT = {
  topBar: { x: 0, y: 0, w: W, h: 58 },
  calendar: { x: 430, y: 8, w: 420, h: 42 },
  garden: { x: 0, y: 58, w: W, h: 452 },
  well: { x: 1150, y: 120, w: 100, h: 150 },
  bottom: { x: 0, y: 510, w: W, h: 210 },
  seeds: { x: 20, y: 560, w: 640, h: 140 },
  tools: { x: 680, y: 560, w: 300, h: 140 },
  actions: { x: 1000, y: 560, w: 260, h: 140 },
};

function plotRect(bed, plot) {
  return {
    x: BED_X + plot * (PLOT_W + PLOT_GAP_X),
    y: BED_Y + bed * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawLeaf(c, x, y, len, angle, color) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

// One plant, drawn for its growth stage. The crop stays recognisable at
// every stage: same leaf colour, fruit colour only when ripe.
function drawPlant(c, cx, baseY, plot) {
  const crop = cropOf(plot);
  const stage = stageOf(plot);
  if (!crop || stage < 0) return;
  const s = 1; // scale
  c.save();
  c.translate(cx, baseY);
  if (stage === 0) {
    // Sprout: two small leaves.
    drawLeaf(c, -4, -6, 12, -0.6, crop.leaf);
    drawLeaf(c, 4, -6, 12, 0.6, crop.leaf);
    c.strokeStyle = '#2e7d32';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.stroke();
  } else if (stage === 1) {
    // Growing: stem + leaves.
    c.strokeStyle = '#2e7d32';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(2, -14, 0, -26); c.stroke();
    drawLeaf(c, -6, -14, 16, -0.8, crop.leaf);
    drawLeaf(c, 6, -18, 16, 0.8, crop.leaf);
    drawLeaf(c, 0, -26, 14, 0, crop.leaf);
  } else if (stage === 2) {
    // Mature: bushy, buds showing.
    c.strokeStyle = '#2e7d32';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, -18, 0, -32); c.stroke();
    drawLeaf(c, -10, -16, 20, -0.9, crop.leaf);
    drawLeaf(c, 10, -18, 20, 0.9, crop.leaf);
    drawLeaf(c, -4, -28, 18, -0.4, crop.leaf);
    drawLeaf(c, 5, -30, 18, 0.4, crop.leaf);
    c.fillStyle = crop.fruit;
    c.beginPath(); c.arc(-7, -30, 3.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(8, -32, 3.5, 0, Math.PI * 2); c.fill();
  } else {
    // Ripe: full plant heavy with fruit, with a soft glow ring.
    c.fillStyle = 'rgba(255, 235, 120, 0.35)';
    c.beginPath(); c.arc(0, -22, 30, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#2e7d32';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -20, 0, -36); c.stroke();
    drawLeaf(c, -12, -18, 22, -0.9, crop.leaf);
    drawLeaf(c, 12, -20, 22, 0.9, crop.leaf);
    drawLeaf(c, -5, -32, 20, -0.4, crop.leaf);
    drawLeaf(c, 6, -34, 20, 0.4, crop.leaf);
    c.fillStyle = crop.fruit;
    const fruits = [[-11, -26], [10, -30], [0, -38], [-3, -18], [12, -16]];
    for (const [fx, fy] of fruits) {
      c.beginPath(); c.arc(fx, fy, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.55)';
      c.beginPath(); c.arc(fx - 2, fy - 2, 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = crop.fruit;
    }
    if (crop.id === 'labu') {
      c.fillStyle = crop.fruit;
      c.beginPath(); c.ellipse(0, -10, 14, 10, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#c85a00';
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -2); c.stroke();
    }
    if (crop.id === 'wortel') {
      c.fillStyle = crop.fruit;
      c.beginPath(); c.moveTo(-6, -4); c.lineTo(6, -4); c.lineTo(0, 8); c.closePath(); c.fill();
    }
  }
  c.restore();
}

function drawWaterDrop(c, x, y, color) {
  c.fillStyle = color || '#4db2ff';
  c.beginPath();
  c.moveTo(x, y - 7);
  c.quadraticCurveTo(x + 5, y + 1, x, y + 5);
  c.quadraticCurveTo(x - 5, y + 1, x, y - 7);
  c.fill();
}

function drawCan(c, x, y, scale, tilt) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(tilt || 0);
  // Body
  c.fillStyle = '#4a90d9';
  roundRect(c, -16, -12, 32, 24, 6);
  c.fill();
  c.fillStyle = '#3572b0';
  c.fillRect(-16, 6, 32, 6);
  // Spout
  c.strokeStyle = '#3572b0';
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(14, -6); c.lineTo(26, -14); c.stroke();
  c.fillStyle = '#7fb2e5';
  c.beginPath(); c.arc(28, -15, 4, 0, Math.PI * 2); c.fill();
  // Handle
  c.strokeStyle = '#2f5f8f';
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(-16, -8); c.quadraticCurveTo(-26, -12, -22, 2); c.stroke();
  // Water level line
  c.fillStyle = '#bfe3ff';
  c.fillRect(-12, 4, 24, 3);
  c.restore();
}

function drawWell(c, x, y, w, h) {
  c.fillStyle = '#8d6e63';
  roundRect(c, x, y + h - 46, w, 46, 8);
  c.fill();
  c.fillStyle = '#5d4037';
  c.fillRect(x + 8, y + h - 54, w - 16, 10);
  // Water surface
  c.fillStyle = '#4db2ff';
  c.beginPath(); c.ellipse(x + w / 2, y + h - 50, w / 2 - 12, 6, 0, 0, Math.PI * 2); c.fill();
  // Roof posts + roof
  c.fillStyle = '#6d4c41';
  c.fillRect(x + 6, y + 18, 8, h - 60);
  c.fillRect(x + w - 14, y + 18, 8, h - 60);
  c.fillStyle = '#a1887f';
  c.beginPath();
  c.moveTo(x - 6, y + 24); c.lineTo(x + w / 2, y); c.lineTo(x + w + 6, y + 24);
  c.closePath(); c.fill();
  // Rope + bucket
  c.strokeStyle = '#d7ccc8';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + w / 2, y + 24); c.lineTo(x + w / 2, y + 44); c.stroke();
  c.fillStyle = '#8d6e63';
  c.fillRect(x + w / 2 - 10, y + 44, 20, 12);
  c.fillStyle = '#3e2723';
  c.font = FONT_SMALL;
  c.textAlign = 'center';
  c.fillText('SUMUR — klik / R', x + w / 2, y + h + 16);
}

function drawCalendar(c, g) {
  const cal = LAYOUT.calendar;
  c.save();
  c.textAlign = 'left';
  // Season chips
  let sx = cal.x;
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const wChip = 62;
    const cur = i === g.season;
    c.fillStyle = cur ? s.accent : 'rgba(255,255,255,0.55)';
    roundRect(c, sx, cal.y, wChip, 20, 9);
    c.fill();
    c.fillStyle = cur ? '#fff' : '#5d4037';
    c.font = 'bold 11px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(s.short, sx + wChip / 2, cal.y + 14);
    sx += wChip + 4;
  }
  // Day dots of the current season
  const dotsY = cal.y + 30;
  const dotW = 12;
  const startX = cal.x + 8;
  c.font = 'bold 10px system-ui, sans-serif';
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const dx = startX + (d - 1) * (dotW + 4);
    const today = d === g.dayInSeason;
    const past = d < g.dayInSeason;
    c.fillStyle = today ? '#e53935' : past ? seasonOf(g).accent : 'rgba(255,255,255,0.7)';
    c.beginPath(); c.arc(dx + dotW / 2, dotsY, today ? 7 : 5.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = today ? '#fff' : '#5d4037';
    c.textAlign = 'center';
    c.fillText(String(d), dx + dotW / 2, dotsY + 3.5);
  }
  c.fillStyle = '#5d4037';
  c.font = FONT_SMALL;
  c.textAlign = 'left';
  c.fillText(seasonOf(g).name + ' · hari ' + g.dayInSeason + '/10', startX + 10 * (dotW + 4) + 8, dotsY + 4);
  c.restore();
}

function drawTopBar(c, g) {
  const s = seasonOf(g);
  c.fillStyle = 'rgba(255,255,255,0.88)';
  c.fillRect(0, 0, W, LAYOUT.topBar.h);
  c.fillStyle = '#2e7d32';
  c.fillRect(0, LAYOUT.topBar.h - 3, W, 3);
  c.fillStyle = '#1b5e20';
  c.font = FONT_TITLE;
  c.textAlign = 'left';
  c.fillText('KEBUN MUSIM', 20, 34);
  c.font = FONT_SMALL;
  c.fillStyle = '#5d4037';
  c.fillText('kebun 40 hari · 4 musim', 20, 50);
  drawCalendar(c, g);
  // Coins + goal, right side
  c.textAlign = 'right';
  c.fillStyle = '#b8860b';
  c.font = FONT_BIG;
  c.fillText('Koin: ' + g.coins, 1270, 26);
  c.fillStyle = g.coins >= GOAL_COINS ? '#2e7d32' : '#5d4037';
  c.font = FONT_SMALL;
  c.fillText('Target ' + GOAL_COINS + ' koin · hari ke-40', 1270, 46);
  // Day clock bar
  const frac = g.frozen ? 1 : Math.max(0, g.dayClock / DAY_SECONDS);
  c.fillStyle = 'rgba(0,0,0,0.15)';
  c.fillRect(880, 8, 150, 8);
  c.fillStyle = frac > 0.3 ? '#ffb52e' : '#e53935';
  c.fillRect(880, 8, 150 * frac, 8);
  c.fillStyle = '#5d4037';
  c.font = FONT_SMALL;
  c.textAlign = 'left';
  c.fillText('Hari ' + g.day + '/40', 880, 32);
}

function drawBeds(c, g, hover) {
  const s = seasonOf(g);
  // Ground
  c.fillStyle = s.ground;
  c.fillRect(0, LAYOUT.topBar.h, W, LAYOUT.garden.h);
  // Soft grass stripes
  c.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 6; i++) c.fillRect(0, 70 + i * 74, W, 30);
  // Bed labels + plots
  const bedNames = ['Bedeng A', 'Bedeng B', 'Bedeng C', 'Bedeng D'];
  for (let b = 0; b < BEDS; b++) {
    const y0 = BED_Y + b * (PLOT_H + PLOT_GAP_Y);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.font = 'bold 13px system-ui, sans-serif';
    c.textAlign = 'left';
    c.fillText(bedNames[b], 24, y0 + 52);
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const plot = g.plots[b][p];
      const r = plotRect(b, p);
      const isHover = hover && hover.bed === b && hover.plot === p;
      // Soil: darker when moist
      c.fillStyle = plot.moisture > 0 ? '#5d4037' : '#8d6e63';
      roundRect(c, r.x, r.y, r.w, r.h, 10);
      c.fill();
      c.fillStyle = plot.moisture > 0 ? '#4e342e' : '#795548';
      roundRect(c, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 8);
      c.fill();
      // Furrows
      c.strokeStyle = 'rgba(0,0,0,0.18)';
      c.lineWidth = 2;
      for (let f = 1; f <= 3; f++) {
        c.beginPath();
        c.moveTo(r.x + 10, r.y + f * (r.h / 4));
        c.lineTo(r.x + r.w - 10, r.y + f * (r.h / 4));
        c.stroke();
      }
      if (plot.crop) {
        drawPlant(c, r.x + r.w / 2, r.y + r.h - 14, plot);
        // Stage label: ripe plots show the name + PANEN! without colliding.
        const crop = cropOf(plot);
        if (isRipe(plot)) {
          c.fillStyle = 'rgba(255,255,255,0.9)';
          c.font = '11px system-ui, sans-serif';
          c.textAlign = 'left';
          c.fillText(crop.name, r.x + 8, r.y + 16);
          c.fillStyle = '#ffeb3b';
          c.font = 'bold 13px system-ui, sans-serif';
          c.textAlign = 'right';
          c.fillText('PANEN!', r.x + r.w - 8, r.y + 16);
        } else {
          c.fillStyle = 'rgba(255,255,255,0.85)';
          c.font = '11px system-ui, sans-serif';
          c.textAlign = 'left';
          c.fillText(crop.name + ' · ' + STAGE_NAMES[stageOf(plot)], r.x + 8, r.y + 16);
        }
        if (plot.moisture > 0) {
          drawWaterDrop(c, r.x + r.w - 16, r.y + r.h - 12, '#7fd4ff');
          drawWaterDrop(c, r.x + r.w - 28, r.y + r.h - 10, '#7fd4ff');
        }
      } else {
        c.fillStyle = 'rgba(255,255,255,0.5)';
        c.font = '12px system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText('kosong', r.x + r.w / 2, r.y + r.h / 2 + 5);
      }
      if (isHover) {
        c.strokeStyle = '#ffeb3b';
        c.lineWidth = 3;
        roundRect(c, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
        c.stroke();
      }
    }
  }
  // Well at the right of the beds
  drawWell(c, LAYOUT.well.x, LAYOUT.well.y, LAYOUT.well.w, LAYOUT.well.h);
  c.fillStyle = 'rgba(0,0,0,0.45)';
  c.font = FONT_SMALL;
  c.textAlign = 'center';
  c.fillText('Air: ' + g.water + '/' + CAN_MAX, LAYOUT.well.x + 50, LAYOUT.well.y + LAYOUT.well.h + 34);
}

function drawBottom(c, g, hover) {
  // Panel background
  c.fillStyle = '#f5efe0';
  c.fillRect(0, LAYOUT.bottom.y, W, LAYOUT.bottom.h);
  c.fillStyle = '#2e7d32';
  c.fillRect(0, LAYOUT.bottom.y, W, 3);
  c.textAlign = 'left';
  c.fillStyle = '#1b5e20';
  c.font = FONT_BIG;
  c.fillText('Toko Benih — klik paket untuk beli + tanam', LAYOUT.seeds.x, LAYOUT.seeds.y - 8);
  // Seed packets
  let px = LAYOUT.seeds.x;
  for (const crop of CROPS) {
    const pw = 120;
    const ph = 128;
    const py = LAYOUT.seeds.y;
    const sel = g.selectedSeed === crop.id;
    const bonus = seasonOf(g).crop === crop.id;
    c.fillStyle = sel ? '#fff8e1' : '#ffffff';
    roundRect(c, px, py, pw, ph, 10);
    c.fill();
    c.strokeStyle = sel ? '#ffb52e' : '#c8b98a';
    c.lineWidth = sel ? 3 : 1.5;
    roundRect(c, px, py, pw, ph, 10);
    c.stroke();
    // Mini plant glyph
    const fake = { crop: crop.id, progress: crop.days, moisture: 0, regrow: 0 };
    drawPlant(c, px + pw / 2, py + 62, fake);
    c.fillStyle = '#1b5e20';
    c.font = 'bold 14px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(crop.name, px + pw / 2, py + 84);
    c.fillStyle = '#5d4037';
    c.font = FONT_SMALL;
    c.fillText(crop.days + ' hari · jual ' + crop.price, px + pw / 2, py + 102);
    if (bonus) {
      c.fillStyle = '#e53935';
      c.font = 'bold 11px system-ui, sans-serif';
      c.fillText('MUSIM INI: x2!', px + pw / 2, py + 118);
    } else {
      c.fillStyle = '#5d4037';
      c.fillText('benih ' + crop.seed + ' koin · [' + crop.key + ']', px + pw / 2, py + 118);
    }
    // Seed count badge
    const n = g.seeds[crop.id] || 0;
    c.fillStyle = n > 0 ? '#2e7d32' : '#b0a58a';
    c.beginPath(); c.arc(px + pw - 12, py + 12, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    c.font = 'bold 12px system-ui, sans-serif';
    c.fillText(String(n), px + pw - 12, py + 16);
    px += pw + 8;
  }
  // Tool belt: watering can + basket
  const tx = LAYOUT.tools.x;
  const ty = LAYOUT.tools.y;
  c.fillStyle = '#1b5e20';
  c.font = FONT_BIG;
  c.textAlign = 'left';
  c.fillText('Di tangan', tx, ty - 8);
  const canSel = g.tool === 'can';
  c.fillStyle = canSel ? '#e3f2fd' : '#ffffff';
  roundRect(c, tx, ty, 140, 128, 10);
  c.fill();
  c.strokeStyle = canSel ? '#4a90d9' : '#c8b98a';
  c.lineWidth = canSel ? 3 : 1.5;
  roundRect(c, tx, ty, 140, 128, 10);
  c.stroke();
  drawCan(c, tx + 70, ty + 44, 1.4, canSel ? -0.35 : 0);
  c.fillStyle = '#1b5e20';
  c.font = 'bold 14px system-ui, sans-serif';
  c.textAlign = 'center';
  c.fillText('Penyiram [Q]', tx + 70, ty + 84);
  // Water gauge
  c.fillStyle = 'rgba(0,0,0,0.15)';
  c.fillRect(tx + 16, ty + 96, 108, 10);
  c.fillStyle = '#4db2ff';
  c.fillRect(tx + 16, ty + 96, 108 * (g.water / CAN_MAX), 10);
  c.fillStyle = '#5d4037';
  c.font = FONT_SMALL;
  c.fillText('air ' + g.water + '/' + CAN_MAX, tx + 70, ty + 122);
  // Basket
  const bx = tx + 156;
  c.fillStyle = '#ffffff';
  roundRect(c, bx, ty, 140, 128, 10);
  c.fill();
  c.strokeStyle = '#c8b98a';
  c.lineWidth = 1.5;
  roundRect(c, bx, ty, 140, 128, 10);
  c.stroke();
  c.fillStyle = '#8d6e63';
  c.beginPath();
  c.moveTo(bx + 20, ty + 46); c.lineTo(bx + 120, ty + 46);
  c.lineTo(bx + 110, ty + 86); c.lineTo(bx + 30, ty + 86);
  c.closePath(); c.fill();
  c.strokeStyle = '#6d4c41';
  c.lineWidth = 3;
  c.beginPath(); c.arc(bx + 70, ty + 46, 22, Math.PI, 0); c.stroke();
  const bc = basketCount(g);
  c.fillStyle = '#1b5e20';
  c.font = 'bold 14px system-ui, sans-serif';
  c.textAlign = 'center';
  c.fillText('Keranjang (' + bc + ')', bx + 70, ty + 104);
  c.fillStyle = '#5d4037';
  c.font = FONT_SMALL;
  c.fillText('nilai: ' + basketValue(g) + ' koin', bx + 70, ty + 120);
  // Actions column
  const ax = LAYOUT.actions.x;
  const ay = LAYOUT.actions.y;
  c.fillStyle = '#1b5e20';
  c.font = FONT_BIG;
  c.textAlign = 'left';
  c.fillText('Aksi', ax, ay - 8);
  button(c, ax, ay, 240, 40, '#ffb52e', '#5d4037', 'JUAL PANEN  [J]', hover && hover.action === 'sell');
  button(c, ax, ay + 48, 240, 40, '#66bb6a', '#ffffff', 'AKHIRI HARI  [Spasi]', hover && hover.action === 'endday');
  button(c, ax, ay + 96, 116, 32, '#ffffff', '#5d4037', 'Bantuan [H]', hover && hover.action === 'help');
  button(c, ax + 124, ay + 96, 116, 32, '#ffffff', '#5d4037', 'Suara [M]', hover && hover.action === 'mute');
  // Message line
  c.fillStyle = '#3e2723';
  c.font = '15px system-ui, sans-serif';
  c.textAlign = 'left';
  const msg = g.message || '';
  c.fillText(msg.length > 120 ? msg.slice(0, 117) + '…' : msg, 20, LAYOUT.bottom.y + 196);
  // End overlay
  if (g.over) {
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff8e1';
    roundRect(c, 340, 230, 600, 220, 16);
    c.fill();
    c.fillStyle = g.won ? '#2e7d32' : '#e53935';
    c.font = 'bold 30px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(g.won ? 'PANEN RAYA! Kamu Menang!' : 'Tahun Panen Selesai', 640, 300);
    c.fillStyle = '#3e2723';
    c.font = '18px system-ui, sans-serif';
    c.fillText('Koin akhir: ' + g.coins + ' / target ' + GOAL_COINS, 640, 340);
    c.fillText('Total panen: ' + g.harvestedTotal + ' tanaman · ' + g.earnedTotal + ' koin dihasilkan', 640, 370);
    c.font = FONT_SMALL;
    c.fillText('Tekan R untuk main lagi dari musim semi.', 640, 410);
  }
  // Help overlay
  if (g.help) {
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#fffde7';
    roundRect(c, 290, 130, 700, 420, 16);
    c.fill();
    c.fillStyle = '#1b5e20';
    c.font = FONT_TITLE;
    c.textAlign = 'center';
    c.fillText('Cara Main — Kebun Musim', 640, 175);
    c.fillStyle = '#3e2723';
    c.font = '16px system-ui, sans-serif';
    const lines = [
      '1. Klik paket benih (atau tekan 1-5), lalu klik bedeng kosong untuk menanam.',
      '2. Pilih Penyiram [Q], klik tanaman untuk menyiram. Tanaman hanya',
      '    tumbuh di pagi hari kalau tanahnya basah.',
      '3. Kalau tanaman matang (tanda PANEN!), klik untuk memanen ke keranjang.',
      '4. Jual panen [J]. Tanaman musim ini dibayar 2x lipat — lihat kalender!',
      '5. Sumur mengisi ulang penyiram (klik sumur / [R]). Satu hari 75 detik,',
      '    atau tekan [Spasi] untuk mengakhiri hari lebih cepat.',
      '6. Capai 400 koin sebelum akhir Musim Dingin (hari ke-40) untuk menang.',
      '',
      'Stroberi tumbuh lagi sekali setelah dipanen. Selada cepat (2 hari),',
      'Labu paling lama (5 hari) tapi paling mahal.',
    ];
    lines.forEach((ln, i) => c.fillText(ln, 640, 210 + i * 26));
    c.font = FONT_SMALL;
    c.fillText('Tekan H atau klik di mana saja untuk menutup.', 640, 525);
  }
}

function button(c, x, y, w, h, bg, fg, label, isHover) {
  c.fillStyle = bg;
  roundRect(c, x, y, w, h, 8);
  c.fill();
  if (isHover) {
    c.strokeStyle = '#ffeb3b';
    c.lineWidth = 3;
    roundRect(c, x, y, w, h, 8);
    c.stroke();
  }
  c.fillStyle = fg;
  c.font = 'bold 15px system-ui, sans-serif';
  c.textAlign = 'center';
  c.fillText(label, x + w / 2, y + h / 2 + 5);
}

// The watering can that follows the mouse when the can is the active tool.
function drawCursorCan(c, g, mouse) {
  if (!mouse || g.tool !== 'can' || g.over) return;
  drawCan(c, mouse.x, mouse.y - 10, 0.9, -0.3);
  c.fillStyle = 'rgba(0,0,0,0.5)';
  c.font = '11px system-ui, sans-serif';
  c.textAlign = 'left';
  c.fillText('menyiram', mouse.x + 14, mouse.y - 18);
}

function render(c, g, ui) {
  c.clearRect(0, 0, W, H);
  drawTopBar(c, g);
  drawBeds(c, g, ui.hover);
  drawBottom(c, g, ui.hover);
  drawCursorCan(c, g, ui.mouse);
}
