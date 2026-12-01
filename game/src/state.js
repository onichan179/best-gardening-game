// KEBUN MUSIM — state: the garden's data and its rules.
// No drawing here, no input here: pure functions over a plain object, so
// the rules can be tested from Node without a browser.
'use strict';

// A plot: { crop: crop id or null, progress: watered days so far,
// moisture: 0 dry / 1 watered today, regrow: regrowths left }.
function emptyPlot() {
  return { crop: null, progress: 0, moisture: 0, regrow: 0 };
}

function newGarden() {
  const plots = [];
  for (let b = 0; b < BEDS; b++) {
    const bed = [];
    for (let p = 0; p < PLOTS_PER_BED; p++) bed.push(emptyPlot());
    plots.push(bed);
  }
  const seeds = {};
  for (const c of CROPS) seeds[c.id] = START.seeds[c.id] || 0;
  return {
    day: 1,                 // 1..40
    season: 0,              // index into SEASONS
    dayInSeason: 1,         // 1..10
    coins: START.coins,
    seeds,
    basket: {},             // crop id -> harvested count waiting to sell
    water: CAN_MAX,
    tool: 'can',            // 'can' or 'seed:<id>'
    selectedSeed: 'selada',
    plots,
    dayClock: DAY_SECONDS,  // seconds left in this day
    message: 'Selamat datang di Kebun Musim! Tanam benih, siram tiap hari, panen dan jual.',
    messageAge: 0,
    over: false,
    won: false,
    harvestedTotal: 0,
    earnedTotal: 0,
    muted: false,
    help: false,
    frozen: false,          // true in screenshot mode: the day clock stops
  };
}

function seasonOf(g) { return SEASONS[g.season]; }

function cropOf(plot) { return plot.crop ? CROP_BY_ID[plot.crop] : null; }

// Growth stage 0..3 from watered days. Ripe exactly when progress reaches days.
function stageOf(plot) {
  const c = cropOf(plot);
  if (!c) return -1;
  if (plot.progress >= c.days) return 3;
  return Math.floor((plot.progress / c.days) * 3);
}

function isRipe(plot) { return plot.crop !== null && stageOf(plot) === 3; }

function say(g, text) {
  g.message = text;
  g.messageAge = 0;
}

// Plant the selected seed on an empty plot. Returns true when it worked.
function plant(g, bed, plot) {
  const p = g.plots[bed][plot];
  if (g.over) return false;
  if (p.crop) { say(g, 'Bedeng ini sudah ditanami.'); return false; }
  const id = g.selectedSeed;
  if ((g.seeds[id] || 0) <= 0) {
    say(g, 'Benih ' + CROP_BY_ID[id].name + ' habis — beli di toko benih bawah (klik paketnya).');
    return false;
  }
  g.seeds[id]--;
  p.crop = id;
  p.progress = 0;
  p.moisture = 0;
  p.regrow = CROP_BY_ID[id].regrow || 0;
  g.tool = 'seed:' + id;
  say(g, CROP_BY_ID[id].name + ' ditanam. Siram dengan penyiram (Q) supaya tumbuh besok.');
  return true;
}

// Water a planted plot. One unit of water, only when the soil is dry.
function water(g, bed, plot) {
  const p = g.plots[bed][plot];
  if (g.over) return false;
  if (!p.crop) { say(g, 'Tanami dulu bedengnya sebelum disiram.'); return false; }
  if (p.moisture > 0) { say(g, 'Tanah ini sudah basah hari ini.'); return false; }
  if (g.water <= 0) {
    say(g, 'Penyiram kosong! Klik sumur di kanan kebun (atau tekan R) untuk isi ulang.');
    return false;
  }
  g.water--;
  p.moisture = 1;
  say(g, CROP_BY_ID[p.crop].name + ' disiram. Besok pagi tumbuh satu tahap.');
  return true;
}

// Harvest a ripe crop into the basket. Strawberries regrow once.
function harvest(g, bed, plot) {
  const p = g.plots[bed][plot];
  if (g.over) return false;
  if (!p.crop) return false;
  if (!isRipe(p)) {
    say(g, CROP_BY_ID[p.crop].name + ' belum matang (' + STAGE_NAMES[stageOf(p)] + '). Sabar, siram tiap hari.');
    return false;
  }
  const id = p.crop;
  g.basket[id] = (g.basket[id] || 0) + 1;
  g.harvestedTotal++;
  if (p.regrow > 0) {
    p.regrow--;
    p.progress = CROP_BY_ID[id].days - 1; // back to mature, grows ripe again
    p.moisture = 0;
    say(g, CROP_BY_ID[id].name + ' dipanen! Tanamannya tumbuh lagi — siram besok untuk panen kedua.');
  } else {
    p.crop = null;
    p.progress = 0;
    p.moisture = 0;
    p.regrow = 0;
    say(g, CROP_BY_ID[id].name + ' dipanen dan masuk keranjang. Jual dengan tombol JUAL (J).');
  }
  return true;
}

// Buy one seed of a crop with coins.
function buySeed(g, id) {
  const c = CROP_BY_ID[id];
  if (g.over) return false;
  if (g.coins < c.seed) {
    say(g, 'Koin kurang untuk benih ' + c.name + ' (' + c.seed + ' koin). Panen dan jual dulu.');
    return false;
  }
  g.coins -= c.seed;
  g.seeds[id] = (g.seeds[id] || 0) + 1;
  g.selectedSeed = id;
  g.tool = 'seed:' + id;
  say(g, 'Beli 1 benih ' + c.name + ' (' + c.seed + ' koin). Klik bedeng kosong untuk menanam.');
  return true;
}

// Sell the whole basket. The season's crop pays double.
function sellAll(g) {
  let total = 0;
  let count = 0;
  const bonus = seasonOf(g).crop;
  for (const id of Object.keys(g.basket)) {
    const n = g.basket[id];
    if (!n) continue;
    const c = CROP_BY_ID[id];
    const each = id === bonus ? c.price * 2 : c.price;
    total += n * each;
    count += n;
  }
  if (count === 0) {
    say(g, 'Keranjang masih kosong — panen dulu tanaman yang sudah matang.');
    return 0;
  }
  g.coins += total;
  g.earnedTotal += total;
  g.basket = {};
  say(g, 'Terjual ' + count + ' panen seharga ' + total + ' koin' +
    (bonus && total > 0 ? ' (tanaman ' + seasonOf(g).name + ' dibayar ganda!)' : '') + '.');
  return total;
}

function refill(g) {
  if (g.water >= CAN_MAX) { say(g, 'Penyiram sudah penuh.'); return false; }
  g.water = CAN_MAX;
  say(g, 'Penyiram diisi penuh dari sumur. Siap menyiram lagi!');
  return true;
}

// End the day: watered crops grow one stage, the calendar moves on.
function endDay(g) {
  if (g.over) return;
  let grew = 0;
  let thirsty = 0;
  for (const bed of g.plots) {
    for (const p of bed) {
      if (!p.crop) continue;
      if (p.moisture > 0) { p.progress++; grew++; }
      else thirsty++;
      p.moisture = 0;
    }
  }
  g.day++;
  g.dayInSeason++;
  if (g.day > 40) {
    g.over = true;
    g.won = g.coins >= GOAL_COINS;
    say(g, g.won
      ? 'Tahun panen selesai — target ' + GOAL_COINS + ' koin tercapai! Kebunmu juara.'
      : 'Tahun panen selesai — ' + g.coins + ' dari ' + GOAL_COINS + ' koin. Coba lagi musim depan!');
    return;
  }
  if (g.dayInSeason > DAYS_PER_SEASON) {
    g.dayInSeason = 1;
    g.season = (g.season + 1) % SEASONS.length;
    say(g, 'Musim berganti: ' + seasonOf(g).name + '! Tanaman ' + CROP_BY_ID[seasonOf(g).crop].name + ' kini dibayar ganda.');
  } else {
    say(g, 'Hari ' + g.day + ' (' + seasonOf(g).name + '): ' + grew + ' tanaman tumbuh' +
      (thirsty ? ', ' + thirsty + ' kehausan karena tak disiram.' : '. Semua tersiram!'));
  }
  g.dayClock = DAY_SECONDS;
}

// One real-time tick (dt seconds). The day clock runs down and ends the day.
function tick(g, dt) {
  g.messageAge += dt;
  if (g.over || g.frozen) return;
  g.dayClock -= dt;
  if (g.dayClock <= 0) endDay(g);
}

function basketCount(g) {
  let n = 0;
  for (const id of Object.keys(g.basket)) n += g.basket[id];
  return n;
}

function basketValue(g) {
  let total = 0;
  const bonus = seasonOf(g).crop;
  for (const id of Object.keys(g.basket)) {
    const c = CROP_BY_ID[id];
    total += g.basket[id] * (id === bonus ? c.price * 2 : c.price);
  }
  return total;
}
