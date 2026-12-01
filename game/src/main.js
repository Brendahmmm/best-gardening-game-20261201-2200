// main.js — wires the garden together: loads a fresh game or one of
// the ?shot=N demo states, handles mouse and keyboard, runs the draw
// loop, and re-renders the panels after every action so planting,
// watering and harvesting answer at once.

import { seasonOfDay } from "./crops.js";
import { freshState, demoState } from "./state.js";
import { useTool, advanceDay, buySeed, buyFertilizer, sellHarvest, sellAllHarvest, claimOrder } from "./garden.js";
import { drawGarden, plotAt } from "./render.js";
import { buildLayout, renderAll, describePlot } from "./ui.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
// ?shot=N loads one of the seeded demo gardens (see state.js) so the
// entry's screenshots can show real mid- and late-game states; with
// no query the player starts a brand-new garden on Spring day 1.
const state = shot ? demoState(shot) : freshState();

const root = document.getElementById("app");
const els = buildLayout(root);
const ctx = els.canvas.getContext("2d");

const handlers = {
  onTool(tool) {
    state.tool = tool;
    refresh();
  },
  onSeed(seedId) {
    state.selectedSeed = seedId;
    state.tool = "plant";
    refresh();
  },
  onBuy(cropId) {
    buySeed(state, cropId);
    refresh();
  },
  onBuyFertilizer() {
    buyFertilizer(state);
    refresh();
  },
  onSell(cropId) {
    sellHarvest(state, cropId);
    refresh();
  },
  onSellAll() {
    sellAllHarvest(state);
    refresh();
  },
  onOrder(index) {
    claimOrder(state, state.orders[index]);
    refresh();
  },
};

function refresh() {
  renderAll(state, els, handlers);
}

els.sleep.addEventListener("click", () => {
  advanceDay(state);
  refresh();
});

els.canvas.addEventListener("click", (event) => {
  const rect = els.canvas.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * els.canvas.width;
  const py = ((event.clientY - rect.top) / rect.height) * els.canvas.height;
  const index = plotAt(els.canvas, px, py);
  if (index >= 0) {
    useTool(state, index);
    refresh();
  }
});

els.canvas.addEventListener("mousemove", (event) => {
  const rect = els.canvas.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * els.canvas.width;
  const py = ((event.clientY - rect.top) / rect.height) * els.canvas.height;
  const index = plotAt(els.canvas, px, py);
  els.canvas.title = index >= 0 ? describePlot(state, index) : "";
  els.canvas.style.cursor = index >= 0 ? "pointer" : "default";
});

const TOOL_KEYS = ["plant", "water", "fertilize", "harvest", "clear"];
window.addEventListener("keydown", (event) => {
  const n = Number(event.key);
  if (n >= 1 && n <= 5) {
    state.tool = TOOL_KEYS[n - 1];
    refresh();
  } else if (event.key === " " || event.key.toLowerCase() === "n") {
    event.preventDefault();
    advanceDay(state);
    refresh();
  }
});

function frame(now) {
  drawGarden(ctx, els.canvas, state, seasonOfDay(state.day), now);
  requestAnimationFrame(frame);
}

refresh();
requestAnimationFrame(frame);
