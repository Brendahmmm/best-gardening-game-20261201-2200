// ui.js — every panel around the canvas: the season calendar, the
// tool belt with the watering can in hand, the seed pouch, the harvest
// basket, the market stall (shop) and the order board. Panels are
// rebuilt from state after every action so what you see is the game.

import { CROPS, CROP_LIST, SEASONS, DAYS_PER_SEASON, seasonOfDay, dayInSeason, yearOfDay, stageName } from "./crops.js";
import { growthOf } from "./garden.js";

const TOOL_INFO = [
  { id: "plant", icon: "🌰", label: "Plant" },
  { id: "water", icon: "🚿", label: "Watering Can" },
  { id: "fertilize", icon: "✨", label: "Fertilize" },
  { id: "harvest", icon: "🧺", label: "Harvest" },
  { id: "clear", icon: "⛏️", label: "Trowel" },
];

export function buildLayout(root) {
  root.innerHTML = `
    <header id="topbar">
      <div id="brand">🌻 Sunvale Garden</div>
      <div id="calendarPanel"></div>
      <div id="purse"></div>
    </header>
    <main id="middle">
      <section id="gardenWrap">
        <canvas id="garden" width="672" height="404"></canvas>
        <div id="eventBar"></div>
        <div id="logBar"></div>
      </section>
      <aside id="side">
        <div class="panel" id="handPanel"></div>
        <div class="panel" id="toolPanel"></div>
        <div class="panel" id="seedPanel"></div>
      </aside>
    </main>
    <footer id="bottombar">
      <div class="panel" id="shopPanel"></div>
      <div class="panel" id="basketPanel"></div>
      <div class="panel" id="orderPanel"></div>
      <button id="sleepBtn">🌙 Sleep → Next Day</button>
    </footer>`;
  return {
    canvas: root.querySelector("#garden"),
    calendar: root.querySelector("#calendarPanel"),
    purse: root.querySelector("#purse"),
    hand: root.querySelector("#handPanel"),
    tools: root.querySelector("#toolPanel"),
    seeds: root.querySelector("#seedPanel"),
    basket: root.querySelector("#basketPanel"),
    shop: root.querySelector("#shopPanel"),
    orders: root.querySelector("#orderPanel"),
    event: root.querySelector("#eventBar"),
    log: root.querySelector("#logBar"),
    sleep: root.querySelector("#sleepBtn"),
  };
}

export function renderAll(state, els, handlers) {
  renderCalendar(state, els.calendar);
  renderPurse(state, els.purse);
  renderHand(state, els.hand);
  renderTools(state, els.tools, handlers);
  renderSeeds(state, els.seeds, handlers);
  renderBasket(state, els.basket, handlers);
  renderShop(state, els.shop, handlers);
  renderOrders(state, els.orders, handlers);
  els.event.textContent = state.lastEvent;
  els.log.innerHTML = state.log.slice(1, 3).map((l) => `<div>${escapeHtml(l)}</div>`).join("");
}

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}

// The season calendar: the year's four seasons, the 28 days of the
// current one as a grid, today highlighted, season favourites noted.
function renderCalendar(state, el) {
  const season = seasonOfDay(state.day);
  const today = dayInSeason(state.day);
  let cells = "";
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cls = d === today ? "day today" : d < today ? "day past" : "day";
    cells += `<span class="${cls}">${d}</span>`;
  }
  const seasonTabs = SEASONS.map((s) =>
    `<span class="seasonTab ${s === season ? "active" : ""}">${seasonIcon(s)} ${s}</span>`).join("");
  const favourites = CROP_LIST.filter((c) => c.bestSeason === season)
    .map((c) => `${c.emoji} ${c.name}`).join(" · ");
  el.innerHTML = `
    <div class="calHead">📅 Year ${yearOfDay(state.day)} — ${seasonIcon(season)} ${season}, Day ${today} of ${DAYS_PER_SEASON}</div>
    <div class="seasonTabs">${seasonTabs}</div>
    <div class="calGrid">${cells}</div>
    <div class="calNote">Grows best now (+50%): ${favourites}</div>`;
}

function seasonIcon(season) {
  return { Spring: "🌸", Summer: "☀️", Autumn: "🍂", Winter: "❄️" }[season];
}

function renderPurse(state, el) {
  el.innerHTML = `
    <div class="coin">🪙 ${state.coins} coins</div>
    <div class="sub">✨ Fertilizer × ${state.fertilizer}</div>
    <div class="sub">🧺 Harvested: ${state.totalHarvested} · Earned: ${state.totalEarned}</div>`;
}

// "In hand" — the selected tool, drawn large. With the watering can
// selected, the gardener is visibly holding the can.
function renderHand(state, els) {
  const tool = TOOL_INFO.find((t) => t.id === state.tool);
  const extra = state.tool === "water"
    ? `<div class="canArt">🚿</div><div class="handNote">Watering can in hand — click a bed to water it. Moist beds grow overnight.</div>`
    : state.tool === "plant"
      ? `<div class="canArt">${CROPS[state.selectedSeed].emoji}</div><div class="handNote">Holding ${CROPS[state.selectedSeed].name} seeds — click an empty bed to plant.</div>`
      : `<div class="canArt">${tool.icon}</div><div class="handNote">${handHint(state.tool)}</div>`;
  els.innerHTML = `<h3>✋ In Hand: ${tool.label}</h3>${extra}`;
}

function handHint(tool) {
  if (tool === "fertilize") return "Click a growing bed to feed it: double growth until harvest.";
  if (tool === "harvest") return "Click a bed ringed in gold (READY) to pick its crop.";
  if (tool === "clear") return "Trowel: clears weeds 🐛 pests, or digs a bed out.";
  return "";
}

function renderTools(state, el, handlers) {
  el.innerHTML = `<h3>🧰 Tool Belt <span class="keys">(keys 1–5)</span></h3>` +
    TOOL_INFO.map((t, i) =>
      `<button class="toolBtn ${state.tool === t.id ? "active" : ""}" data-tool="${t.id}">${t.icon} ${t.label} <kbd>${i + 1}</kbd></button>`).join("");
  el.querySelectorAll("[data-tool]").forEach((b) =>
    b.addEventListener("click", () => handlers.onTool(b.dataset.tool)));
}

function renderSeeds(state, el, handlers) {
  const rows = CROP_LIST.map((c) => {
    const count = state.seeds[c.id];
    return `<button class="seedRow ${state.selectedSeed === c.id ? "active" : ""}" data-seed="${c.id}">
      <span>${c.emoji} ${c.name}</span><span class="count">× ${count}</span>
      <span class="seedMeta">${c.pointsToMature}d · best ${c.bestSeason}</span></button>`;
  }).join("");
  el.innerHTML = `<h3>🌰 Seed Inventory <span class="keys">(click to hold)</span></h3>${rows}`;
  el.querySelectorAll("[data-seed]").forEach((b) =>
    b.addEventListener("click", () => handlers.onSeed(b.dataset.seed)));
}

function renderBasket(state, el, handlers) {
  const rows = CROP_LIST.filter((c) => state.harvest[c.id] > 0)
    .map((c) => `<div class="basketRow"><span>${c.emoji} ${c.name} × ${state.harvest[c.id]}</span>
      <button data-sell="${c.id}">Sell ${c.sellPrice}🪙</button></div>`).join("");
  const any = CROP_LIST.some((c) => state.harvest[c.id] > 0);
  el.innerHTML = `<h3>🧺 Harvest Inventory</h3>` +
    (rows || `<div class="empty">Basket is empty — harvest a READY bed.</div>`) +
    (any ? `<button id="sellAllBtn" class="wideBtn">💰 Sell Whole Basket</button>` : "");
  el.querySelectorAll("[data-sell]").forEach((b) =>
    b.addEventListener("click", () => handlers.onSell(b.dataset.sell)));
  const all = el.querySelector("#sellAllBtn");
  if (all) all.addEventListener("click", () => handlers.onSellAll());
}

function renderShop(state, el, handlers) {
  const items = CROP_LIST.map((c) =>
    `<button class="shopItem" data-buy="${c.id}" ${state.coins < c.seedCost ? "disabled" : ""}>
      ${c.emoji} ${c.name} seed<br><b>${c.seedCost}🪙</b> → sells ${c.sellPrice}🪙<br>
      <span class="seedMeta">${c.blurb}</span></button>`).join("");
  el.innerHTML = `<h3>🏪 Market Stall — Buy Seeds</h3><div class="shopGrid">${items}
    <button class="shopItem" data-buyfert="1" ${state.coins < 15 ? "disabled" : ""}>✨ Fertilizer bag<br><b>15🪙</b> → double growth</button></div>`;
  el.querySelectorAll("[data-buy]").forEach((b) =>
    b.addEventListener("click", () => handlers.onBuy(b.dataset.buy)));
  const fert = el.querySelector("[data-buyfert]");
  if (fert) fert.addEventListener("click", () => handlers.onBuyFertilizer());
}

function renderOrders(state, el, handlers) {
  const rows = state.orders.map((o, i) => {
    const c = CROPS[o.cropId];
    if (o.done) return `<div class="order done">✅ Delivered: ${o.need} × ${c.emoji} ${c.name} (+${o.reward}🪙)</div>`;
    const ready = o.have >= o.need;
    return `<div class="order"><span>📦 Order: ${o.need} × ${c.emoji} ${c.name} — picked ${o.have}/${o.need} · reward ${o.reward}🪙</span>
      ${ready ? `<button data-order="${i}">Deliver</button>` : ""}</div>`;
  }).join("");
  el.innerHTML = `<h3>📋 Village Orders</h3>${rows || `<div class="empty">No orders right now.</div>`}`;
  el.querySelectorAll("[data-order]").forEach((b) =>
    b.addEventListener("click", () => handlers.onOrder(Number(b.dataset.order))));
}

// A one-line description of a bed, used for the hover tooltip/status.
export function describePlot(state, index) {
  const plot = state.plots[index];
  if (!plot.cropId) return `Bed ${index + 1}: empty soil (moisture ${Math.round(plot.water * 100)}%)`;
  const crop = CROPS[plot.cropId];
  const pct = Math.round(growthOf(plot) * 100);
  const bits = [`${crop.name}`, stageName(growthOf(plot)), `${pct}% grown`, `moisture ${Math.round(plot.water * 100)}%`];
  if (plot.fertilized) bits.push("fertilized ×2");
  if (plot.weed) bits.push("WEEDS — clear them!");
  if (plot.pest) bits.push("APHIDS — clear them!");
  return `Bed ${index + 1}: ${bits.join(" · ")}`;
}
