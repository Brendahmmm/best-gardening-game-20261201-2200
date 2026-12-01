// garden.js — the rules of the garden: what each tool does to a bed,
// and what happens overnight when the gardener sleeps. Water and soil
// carry between days: a bed watered today grows tonight, a dry bed
// stalls, weeds choke growth and fertilizer doubles it.

import { CROPS, seasonOfDay } from "./crops.js";
import { emptyPlot } from "./state.js";

// Small deterministic random source so a day always plays out the
// same way for the same garden (mulberry32).
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function growthOf(plot) {
  if (!plot.cropId) return 0;
  return Math.min(1, plot.points / CROPS[plot.cropId].pointsToMature);
}

export function isReady(plot) {
  return plot.cropId !== null && growthOf(plot) >= 1;
}

export function say(state, message) {
  state.lastEvent = message;
  state.log.unshift(message);
  if (state.log.length > 5) state.log.length = 5;
}

// Apply the tool in hand to one bed. Returns true when something changed.
export function useTool(state, index) {
  const plot = state.plots[index];
  if (state.tool === "plant") return plantSeed(state, plot);
  if (state.tool === "water") return waterPlot(state, index, plot);
  if (state.tool === "fertilize") return fertilizePlot(state, plot);
  if (state.tool === "harvest") return harvestPlot(state, plot);
  if (state.tool === "clear") return clearPlot(state, plot);
  return false;
}

function plantSeed(state, plot) {
  if (plot.cropId) {
    say(state, "That bed is taken — pick an empty patch of soil.");
    return false;
  }
  const id = state.selectedSeed;
  if (state.seeds[id] <= 0) {
    say(state, `No ${CROPS[id].name} seeds left — buy more at the stall.`);
    return false;
  }
  state.seeds[id] -= 1;
  plot.cropId = id;
  plot.points = 0;
  plot.water = Math.max(plot.water, 0.25);
  say(state, `Planted ${CROPS[id].name}. Water it, then sleep to grow it.`);
  return true;
}

function waterPlot(state, index, plot) {
  state.wateringPlot = index;
  state.waterAnimUntil = performance.now() + 650;
  if (!plot.cropId) {
    plot.water = 1;
    say(state, "Watered the bare soil — it will stay moist for planting.");
    return true;
  }
  if (plot.water >= 0.99) {
    say(state, "That bed is already soaked. Save your arm!");
    return true;
  }
  plot.water = 1;
  say(state, `Watered the ${CROPS[plot.cropId].name} bed. It will grow tonight.`);
  return true;
}

function fertilizePlot(state, plot) {
  if (!plot.cropId) {
    say(state, "Fertilizer needs a plant to feed.");
    return false;
  }
  if (plot.fertilized) {
    say(state, "Already fertilized — this one grows at double speed.");
    return false;
  }
  if (state.fertilizer <= 0) {
    say(state, "Out of fertilizer — the stall sells a bag for 15 coins.");
    return false;
  }
  state.fertilizer -= 1;
  plot.fertilized = true;
  say(state, `Fed the ${CROPS[plot.cropId].name}. Growth doubled!`);
  return true;
}

function harvestPlot(state, plot) {
  if (!plot.cropId) {
    say(state, "Nothing to harvest in an empty bed.");
    return false;
  }
  if (!isReady(plot)) {
    say(state, `The ${CROPS[plot.cropId].name} is not ready yet — it needs more watered days.`);
    return false;
  }
  const id = plot.cropId;
  state.harvest[id] += plot.pest ? 0 : 1; // aphid-nibbled crops are lost
  state.totalHarvested += 1;
  for (const order of state.orders) {
    if (!order.done && order.cropId === id && order.have < order.need) order.have += 1;
  }
  Object.assign(plot, emptyPlot());
  say(state, plot.pest
    ? "Aphids ruined that one — clear pests with the trowel next time."
    : `Harvested a ${CROPS[id].name}! It is in your basket.`);
  return true;
}

function clearPlot(state, plot) {
  if (plot.weed || plot.pest) {
    plot.weed = false;
    plot.pest = false;
    say(state, "Cleared! The crop can breathe again.");
    return true;
  }
  if (plot.cropId) {
    Object.assign(plot, emptyPlot());
    say(state, "Dug the bed out. Fresh soil, fresh start.");
    return true;
  }
  say(state, "That bed is already clean.");
  return false;
}

// Sleep: advance one day. Growth depends on moisture, season match,
// fertilizer and weeds — the choice of what to plant when matters.
export function advanceDay(state) {
  const season = seasonOfDay(state.day);
  const rng = makeRng(state.day * 7919 + state.totalHarvested * 131);
  let grew = 0;
  let withered = 0;
  for (const plot of state.plots) {
    if (!plot.cropId) {
      plot.water = Math.max(0, plot.water - 0.4);
      continue;
    }
    const crop = CROPS[plot.cropId];
    if (growthOf(plot) < 1) {
      let gain = 0;
      if (plot.water > 0.35) gain = 1;                    // watered: full growth
      else if (plot.water > 0.05) gain = 0.4;             // damp: slow growth
      if (crop.bestSeason === season) gain *= 1.5;        // in-season bonus
      if (plot.fertilized) gain *= 2;                     // fed beds race ahead
      if (plot.weed) gain *= 0.25;                        // weeds choke growth
      if (gain > 0) grew += 1;
      plot.points = Math.min(crop.pointsToMature, plot.points + gain);
      if (plot.water <= 0.05 && rng() < 0.25) withered += 1;
    }
    plot.water = Math.max(0, plot.water - 0.55);
    // Night visitors: weeds sprout and aphids land, now and then.
    if (rng() < 0.10) plot.weed = true;
    if (isReady(plot) && rng() < 0.08) plot.pest = true;
  }
  state.day += 1;
  const newSeason = seasonOfDay(state.day);
  if (newSeason !== season) {
    say(state, `🍂 The season turns: welcome to ${newSeason}! Check what grows best now.`);
  } else if (withered > 0) {
    say(state, `Day ${state.day} — ${withered} thirsty crop(s) stalled. Water before sleeping!`);
  } else {
    say(state, `Day ${state.day} of ${newSeason} — ${grew} bed(s) grew overnight.`);
  }
  maybeNewOrder(state, rng);
  return state;
}

function maybeNewOrder(state, rng) {
  const open = state.orders.filter((o) => !o.done);
  if (open.length >= 3 || rng() < 0.45) return;
  const ids = Object.keys(CROPS);
  const cropId = ids[Math.floor(rng() * ids.length)];
  const need = 2 + Math.floor(rng() * 3);
  state.orders.push({
    cropId,
    need,
    have: 0,
    reward: need * CROPS[cropId].sellPrice + 20,
    done: false,
  });
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    say(state, `Not enough coins for ${crop.name} seeds (need ${crop.seedCost}).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

export function buyFertilizer(state) {
  if (state.coins < 15) {
    say(state, "Fertilizer costs 15 coins — sell some harvest first.");
    return false;
  }
  state.coins -= 15;
  state.fertilizer += 1;
  say(state, "Bought a bag of fertilizer (15 coins).");
  return true;
}

export function sellHarvest(state, cropId) {
  if (state.harvest[cropId] <= 0) return false;
  const price = CROPS[cropId].sellPrice;
  state.harvest[cropId] -= 1;
  state.coins += price;
  state.totalEarned += price;
  say(state, `Sold a ${CROPS[cropId].name} for ${price} coins.`);
  return true;
}

export function sellAllHarvest(state) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(CROPS)) {
    total += state.harvest[id] * CROPS[id].sellPrice;
    count += state.harvest[id];
    state.harvest[id] = 0;
  }
  if (count === 0) {
    say(state, "The basket is empty — harvest something first!");
    return false;
  }
  state.coins += total;
  state.totalEarned += total;
  say(state, `Market day! Sold ${count} crops for ${total} coins.`);
  return true;
}

export function claimOrder(state, order) {
  if (order.done || order.have < order.need) return false;
  // Handing over an order consumes the harvested crops from the basket.
  if (state.harvest[order.cropId] < order.need) {
    say(state, `You picked ${order.need} for the order but the basket holds ${state.harvest[order.cropId]} — keep them unsold!`);
    return false;
  }
  state.harvest[order.cropId] -= order.need;
  order.done = true;
  state.coins += order.reward;
  state.totalEarned += order.reward;
  say(state, `Order delivered: ${order.need} × ${CROPS[order.cropId].name} → +${order.reward} coins! 🎉`);
  return true;
}
