// KEBUN MUSIM — shots: deterministic garden states for the screenshots.
// ?shot=start shows a spring garden mid-play; ?shot=water catches the can
// in hand over a thirsty bed; ?shot=harvest shows ripe crops and a full
// basket; ?shot=season shows summer with its doubled strawberry. The day
// clock is frozen in shot mode so every screenshot is reproducible.
'use strict';

function plantAt(g, bed, plot, id, progress, moisture) {
  const p = g.plots[bed][plot];
  p.crop = id;
  p.progress = progress;
  p.moisture = moisture || 0;
  p.regrow = CROP_BY_ID[id].regrow || 0;
}

function applyShot(g, name) {
  g.frozen = true;
  g.help = false;
  g.over = false;
  if (name === 'water') {
    // Mid-watering: spring day 3, mixed stages, can in hand, half a tank.
    g.day = 3; g.season = 0; g.dayInSeason = 3;
    g.coins = 54; g.water = 5;
    g.tool = 'can';
    plantAt(g, 0, 0, 'selada', 1, 1);
    plantAt(g, 0, 1, 'selada', 2, 1);
    plantAt(g, 0, 2, 'wortel', 1, 0);
    plantAt(g, 0, 3, 'wortel', 2, 0);
    plantAt(g, 0, 4, 'tomat', 1, 1);
    plantAt(g, 1, 0, 'stroberi', 2, 0);
    plantAt(g, 1, 1, 'stroberi', 1, 1);
    plantAt(g, 1, 2, 'labu', 2, 0);
    plantAt(g, 1, 3, 'labu', 3, 1);
    plantAt(g, 2, 1, 'selada', 2, 1);
    plantAt(g, 2, 2, 'tomat', 3, 0);
    plantAt(g, 3, 0, 'wortel', 3, 1);
    say(g, 'Penyiram di tangan — klik tanaman untuk menyiram.');
  } else if (name === 'harvest') {
    // Harvest time: spring day 6, ripe rows, basket already half full.
    g.day = 6; g.season = 0; g.dayInSeason = 6;
    g.coins = 128; g.water = 8;
    g.tool = 'can';
    plantAt(g, 0, 0, 'selada', 2, 1);
    plantAt(g, 0, 1, 'selada', 2, 0);
    plantAt(g, 0, 2, 'selada', 2, 1);
    plantAt(g, 0, 3, 'wortel', 3, 1);
    plantAt(g, 0, 4, 'wortel', 3, 0);
    plantAt(g, 1, 0, 'stroberi', 3, 1);
    plantAt(g, 1, 1, 'stroberi', 3, 0);
    plantAt(g, 1, 2, 'tomat', 4, 1);
    plantAt(g, 1, 3, 'tomat', 2, 0);
    plantAt(g, 2, 0, 'labu', 3, 1);
    plantAt(g, 2, 1, 'labu', 2, 0);
    plantAt(g, 3, 3, 'wortel', 3, 1);
    g.basket = { selada: 3, wortel: 2, stroberi: 1 };
    g.harvestedTotal = 6;
    say(g, 'Panen! Tanaman bertanda PANEN! sudah matang — klik untuk memanen.');
  } else if (name === 'season') {
    // Summer: season changed, strawberries pay double, palette turned warm.
    g.day = 12; g.season = 1; g.dayInSeason = 2;
    g.coins = 214; g.water = 10;
    g.tool = 'seed:stroberi';
    g.selectedSeed = 'stroberi';
    plantAt(g, 0, 0, 'stroberi', 2, 1);
    plantAt(g, 0, 1, 'stroberi', 3, 1);
    plantAt(g, 0, 2, 'stroberi', 1, 0);
    plantAt(g, 0, 3, 'tomat', 3, 1);
    plantAt(g, 0, 4, 'tomat', 4, 0);
    plantAt(g, 1, 0, 'labu', 4, 1);
    plantAt(g, 1, 1, 'labu', 2, 0);
    plantAt(g, 1, 2, 'selada', 2, 1);
    plantAt(g, 2, 0, 'wortel', 3, 1);
    plantAt(g, 2, 4, 'stroberi', 3, 0);
    plantAt(g, 3, 1, 'tomat', 1, 1);
    g.basket = { stroberi: 2 };
    g.earnedTotal = 96;
    say(g, 'Musim Panas! Stroberi kini dibayar ganda — tanam sebanyak-banyaknya.');
  } else {
    // start: spring day 1, a garden already alive with every stage visible.
    g.day = 1; g.season = 0; g.dayInSeason = 1;
    g.coins = 30; g.water = 10;
    g.tool = 'can';
    plantAt(g, 0, 0, 'selada', 0, 0);
    plantAt(g, 0, 1, 'selada', 1, 1);
    plantAt(g, 0, 2, 'wortel', 1, 0);
    plantAt(g, 0, 3, 'wortel', 2, 1);
    plantAt(g, 0, 4, 'tomat', 2, 0);
    plantAt(g, 0, 5, 'tomat', 3, 1);
    plantAt(g, 1, 0, 'stroberi', 0, 1);
    plantAt(g, 1, 1, 'stroberi', 2, 0);
    plantAt(g, 1, 2, 'labu', 1, 1);
    plantAt(g, 1, 3, 'labu', 3, 0);
    plantAt(g, 2, 2, 'selada', 2, 1);
    plantAt(g, 2, 3, 'wortel', 3, 1);
    plantAt(g, 3, 4, 'tomat', 4, 1);
    say(g, 'Selamat datang di Kebun Musim! Tanam benih, siram tiap hari, panen dan jual.');
  }
}
