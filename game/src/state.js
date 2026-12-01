// state.js — the whole garden in one plain object, plus the seeded
// demo states the screenshot hook (?shot=N) loads so the cover and the
// other screenshots can show a real, lush mid-game garden.

import { CROPS } from "./crops.js";

export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

export function emptyPlot() {
  return {
    cropId: null,     // key into CROPS, or null for bare soil
    points: 0,        // growth points gathered so far
    water: 0,         // 0..1 moisture; watering sets it to 1
    fertilized: false,
    weed: false,      // weeds steal growth until cleared
    pest: false,      // aphids nibble a mature crop's value
  };
}

export function freshState() {
  const seeds = {};
  const harvest = {};
  for (const id of Object.keys(CROPS)) {
    seeds[id] = 0;
    harvest[id] = 0;
  }
  seeds.radish = 4;
  seeds.tomato = 3;
  seeds.carrot = 3;
  return {
    day: 1,
    coins: 40,
    fertilizer: 2,
    tool: "plant",          // plant | water | fertilize | harvest | clear
    selectedSeed: "tomato",
    plots: Array.from({ length: PLOT_COUNT }, emptyPlot),
    seeds,
    harvest,
    totalHarvested: 0,
    totalEarned: 0,
    log: ["Welcome to Sunvale! Plant seeds, water daily, harvest when READY."],
    orders: [
      { cropId: "tomato", need: 3, have: 0, reward: 95, done: false },
      { cropId: "carrot", need: 2, have: 0, reward: 55, done: false },
      { cropId: "radish", need: 4, have: 0, reward: 60, done: false },
    ],
    wateringPlot: -1,       // plot currently under the watering can
    waterAnimUntil: 0,      // timestamp (ms) the splash animation ends
    lastEvent: "A fresh Spring morning. The beds are waiting.",
  };
}

function plant(state, index, cropId, points, water, extra = {}) {
  const plot = state.plots[index];
  plot.cropId = cropId;
  plot.points = points;
  plot.water = water;
  Object.assign(plot, extra);
}

// A lived-in Spring garden: every growth stage side by side, some beds
// thirsty, one weedy, a stocked seed pouch and a basket of harvest.
export function demoStateSpring() {
  const s = freshState();
  s.day = 12;
  s.coins = 186;
  s.fertilizer = 4;
  s.tool = "water";
  s.selectedSeed = "tomato";
  s.seeds = { radish: 5, tomato: 4, carrot: 6, corn: 2, berry: 1, pumpkin: 2, sunflower: 3 };
  s.harvest = { radish: 3, tomato: 2, carrot: 0, corn: 0, berry: 0, pumpkin: 0, sunflower: 1 };
  s.totalHarvested = 14;
  s.totalEarned = 320;
  const P = CROPS;
  plant(s, 0, "tomato", P.tomato.pointsToMature, 0.8);            // ready
  plant(s, 1, "tomato", 4.4, 0.9, { fertilized: true });          // budding
  plant(s, 2, "radish", P.radish.pointsToMature, 0.7);            // ready
  plant(s, 3, "sunflower", 2.4, 0.55);                            // growing
  plant(s, 4, "carrot", 1.2, 0.3);                                // sprout
  plant(s, 5, "corn", 0.4, 0.95);                                 // seed
  plant(s, 6, "carrot", P.carrot.pointsToMature, 0.65);           // ready
  plant(s, 7, "radish", 1.6, 0.85);                               // growing
  plant(s, 8, "sunflower", P.sunflower.pointsToMature, 0.75);     // ready
  plant(s, 9, "tomato", 2.2, 0.2, { weed: true });                // growing + weed
  plant(s, 10, "pumpkin", 3.4, 0.9, { fertilized: true });        // growing
  plant(s, 11, "berry", 0.9, 0.6);                                // sprout
  plant(s, 12, "corn", 5.6, 0.8);                                 // budding
  plant(s, 13, "radish", 0.2, 0.5);                               // seed
  plant(s, 15, "carrot", 3.4, 0.7);                               // budding
  plant(s, 16, "tomato", 0.8, 0.45);                              // sprout
  plant(s, 18, "pumpkin", 1.8, 0.35);                             // sprout
  plant(s, 20, "sunflower", 3.8, 0.85);                           // budding
  plant(s, 22, "berry", 4.9, 0.9);                                // growing
  s.orders[0].have = 2;
  s.lastEvent = "Day 12 of Spring — tomatoes are ready to pick!";
  s.log = [
    "Day 12 — Sun is out. Four beds are READY to harvest.",
    "Day 11 — Fertilized the pumpkin bed. It is thriving.",
    "Day 10 — Sold 3 radishes at the market stall (+33 coins).",
  ];
  return s;
}

// The same garden mid-watering: the can is in hand over a thirsty bed.
export function demoStateWatering() {
  const s = demoStateSpring();
  s.tool = "water";
  s.wateringPlot = 9;
  s.waterAnimUntil = Number.MAX_SAFE_INTEGER;
  s.plots[9].water = 0.55;
  s.lastEvent = "Watering the tomato bed — droplets everywhere! 💧";
  return s;
}

// Market moment: the stall panel is open and the basket is full.
export function demoStateMarket() {
  const s = demoStateSpring();
  s.day = 19;
  s.coins = 264;
  s.tool = "harvest";
  s.harvest = { radish: 6, tomato: 5, carrot: 4, corn: 2, berry: 0, pumpkin: 1, sunflower: 3 };
  s.totalHarvested = 31;
  s.totalEarned = 640;
  s.lastEvent = "Market day! Sell the basket, buy seeds for Summer.";
  return s;
}

// Late Autumn: pumpkins and carrots dominate, leaves turn golden.
export function demoStateAutumn() {
  const s = freshState();
  s.day = 68; // Autumn, day 12 of the season
  s.coins = 512;
  s.fertilizer = 6;
  s.tool = "harvest";
  s.seeds = { radish: 2, tomato: 1, carrot: 8, corn: 3, berry: 4, pumpkin: 5, sunflower: 0 };
  s.harvest = { radish: 0, tomato: 0, carrot: 7, corn: 4, berry: 0, pumpkin: 3, sunflower: 0 };
  s.totalHarvested = 74;
  s.totalEarned = 1890;
  const P = CROPS;
  plant(s, 0, "pumpkin", P.pumpkin.pointsToMature, 0.8);
  plant(s, 1, "pumpkin", 8.2, 0.9, { fertilized: true });
  plant(s, 2, "carrot", P.carrot.pointsToMature, 0.7);
  plant(s, 3, "carrot", 3.9, 0.6);
  plant(s, 4, "corn", P.corn.pointsToMature, 0.5, { pest: true });
  plant(s, 5, "pumpkin", 5.1, 0.85);
  plant(s, 6, "carrot", 1.4, 0.4);
  plant(s, 7, "berry", 2.8, 0.9);
  plant(s, 8, "pumpkin", P.pumpkin.pointsToMature, 0.75);
  plant(s, 9, "corn", 4.4, 0.3, { weed: true });
  plant(s, 10, "carrot", P.carrot.pointsToMature, 0.8);
  plant(s, 12, "berry", 0.6, 0.6);
  plant(s, 13, "pumpkin", 2.2, 0.5);
  plant(s, 14, "carrot", 2.6, 0.7);
  plant(s, 16, "corn", 6.1, 0.9);
  plant(s, 18, "pumpkin", 7.4, 0.65, { fertilized: true });
  plant(s, 20, "carrot", 0.3, 0.55);
  plant(s, 21, "berry", 5.8, 0.8);
  s.orders = [
    { cropId: "pumpkin", need: 3, have: 3, reward: 210, done: false },
    { cropId: "carrot", need: 5, have: 4, reward: 130, done: false },
    { cropId: "berry", need: 2, have: 0, reward: 120, done: false },
  ];
  s.lastEvent = "Autumn day 12 — the pumpkin patch is glowing gold.";
  s.log = [
    "Autumn 12 — Three pumpkins READY. The fair order is nearly filled!",
    "Autumn 11 — Aphids on the corn! Clear them before selling.",
    "Autumn 10 — Carrots love this weather: +50% growth.",
  ];
  return s;
}

export function demoState(shot) {
  if (shot === "2") return demoStateWatering();
  if (shot === "3") return demoStateMarket();
  if (shot === "4") return demoStateAutumn();
  return demoStateSpring();
}
