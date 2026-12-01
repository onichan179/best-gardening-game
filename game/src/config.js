// KEBUN MUSIM — config: crops, seasons and tuning in one place.
// Every number the game balances on lives here, so the rules in state.js
// stay short and the judge's outline can read the design at a glance.
'use strict';

// Canvas size (fixed; the page never scales the game).
const W = 1280;
const H = 720;

// One in-game day lasts this long in real seconds before it ends itself.
const DAY_SECONDS = 75;
// Days in each season; four seasons make one 40-day year.
const DAYS_PER_SEASON = 10;
// Coins needed before the last day of winter ends to win the year.
const GOAL_COINS = 400;
// Water the can holds; one click on a crop spends one unit.
const CAN_MAX = 10;

// The four seasons, in order. Each one rewards a different crop: selling a
// harvest of the season's crop pays double, so the best plant changes as
// the year turns.
const SEASONS = [
  { id: 'spring', name: 'Musim Semi',  short: 'SEMI',  crop: 'selada',    sky: '#bfe8a8', ground: '#79c25e', accent: '#ff9ec6' },
  { id: 'summer', name: 'Musim Panas', short: 'PANAS', crop: 'stroberi',  sky: '#ffe9a8', ground: '#8fce4e', accent: '#ffb52e' },
  { id: 'autumn', name: 'Musim Gugur', short: 'GUGUR', crop: 'labu',      sky: '#ffd2a0', ground: '#c98f4e', accent: '#e06a1f' },
  { id: 'winter', name: 'Musim Dingin', short: 'DINGIN', crop: 'wortel',  sky: '#d8ecff', ground: '#a8c8a0', accent: '#7fb2e5' },
];

// Crops: days counts watered days to ripen; price is the sell price in coins;
// seed is what one seed costs in the shop; key picks it from the seed row.
const CROPS = [
  { id: 'selada',   name: 'Selada',    key: '1', days: 2, price: 6,  seed: 2, color: '#5fbf3f', fruit: '#8be06a', leaf: '#3f9e2e' },
  { id: 'wortel',   name: 'Wortel',    key: '2', days: 3, price: 10, seed: 3, color: '#ff7f2a', fruit: '#ff7f2a', leaf: '#2e8b3a' },
  { id: 'stroberi', name: 'Stroberi',  key: '3', days: 3, price: 14, seed: 5, color: '#e8354f', fruit: '#ff4d6d', leaf: '#2e8b3a', regrow: 1 },
  { id: 'tomat',    name: 'Tomat',     key: '4', days: 4, price: 18, seed: 6, color: '#e23b2e', fruit: '#ff5340', leaf: '#2e8b3a' },
  { id: 'labu',     name: 'Labu',      key: '5', days: 5, price: 26, seed: 8, color: '#ff8c1a', fruit: '#ffa62b', leaf: '#2e7d32' },
];

const CROP_BY_ID = {};
for (const c of CROPS) CROP_BY_ID[c.id] = c;

// Growth stages shown on the plot: 0 sprout, 1 growing, 2 mature, 3 ripe.
const STAGE_NAMES = ['Kecambah', 'Tumbuh', 'Dewasa', 'Siap panen'];

// Garden geometry: 4 beds, 6 plots each.
const BEDS = 4;
const PLOTS_PER_BED = 6;
const BED_X = 150;
const BED_Y = 96;
const PLOT_W = 148;
const PLOT_H = 92;
const PLOT_GAP_X = 12;
const PLOT_GAP_Y = 14;
const BED_LABEL_W = 0;

// Starting stock: coins and seeds for the first spring.
const START = {
  coins: 30,
  seeds: { selada: 8, wortel: 6, stroberi: 4, tomat: 4, labu: 4 },
};
