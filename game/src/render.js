// render.js — draws the garden beds on the canvas: soil whose colour
// deepens with moisture, and every crop drawn recognisably at each of
// its four growth stages (seed, sprout, growing, budding, ready).

import { CROPS } from "./crops.js";
import { COLS, ROWS } from "./state.js";
import { growthOf, isReady } from "./garden.js";

const SEASON_GROUND = {
  Spring: "#79c25f",
  Summer: "#5fb84e",
  Autumn: "#c99a3f",
  Winter: "#b9cdd6",
};
const SEASON_SKY = {
  Spring: "#bfe8ff",
  Summer: "#a5dcff",
  Autumn: "#ffd9a0",
  Winter: "#dfe9f2",
};

export function plotRect(canvas, index) {
  const pad = 14;
  const gap = 10;
  const w = (canvas.width - pad * 2 - gap * (COLS - 1)) / COLS;
  const h = (canvas.height - pad * 2 - gap * (ROWS - 1)) / ROWS;
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return { x: pad + col * (w + gap), y: pad + row * (h + gap), w, h };
}

export function plotAt(canvas, px, py) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(canvas, i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGarden(ctx, canvas, state, season, now) {
  ctx.fillStyle = SEASON_SKY[season];
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = SEASON_GROUND[season];
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Mown stripes so the lawn reads as a garden, not a flat fill.
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) ctx.fillRect((canvas.width / 8) * i, 0, canvas.width / 8, canvas.height);
  }
  if (season === "Winter") drawSnowSpecks(ctx, canvas);
  for (let i = 0; i < state.plots.length; i++) {
    drawPlot(ctx, canvas, state, i, now);
  }
  if (state.wateringPlot >= 0 && now < state.waterAnimUntil) {
    drawWatering(ctx, canvas, state, now);
  }
}

function drawSnowSpecks(ctx, canvas) {
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 40; i++) {
    const x = ((i * 173) % canvas.width) + 4;
    const y = ((i * 269) % canvas.height) + 4;
    ctx.fillRect(x, y, 3, 3);
  }
}

function drawPlot(ctx, canvas, state, index, now) {
  const plot = state.plots[index];
  const r = plotRect(canvas, index);
  // Wooden bed frame.
  ctx.fillStyle = "#8a5a2b";
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  // Soil: dry soil is pale, watered soil is deep and dark.
  const dry = "#b0824f";
  const wet = "#6b4226";
  ctx.fillStyle = mixColour(dry, wet, plot.water);
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = "rgba(0,0,0,0.16)";
  ctx.lineWidth = 2;
  for (let f = 1; f <= 3; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 16;
  if (plot.cropId) drawPlant(ctx, plot, cx, baseY, r, now, index);
  else drawEmptyBed(ctx, cx, baseY, plot.water);
  if (plot.weed) drawWeeds(ctx, r);
  if (plot.pest) drawPests(ctx, r, now);
  if (plot.fertilized && plot.cropId) {
    ctx.font = "15px sans-serif";
    ctx.fillText("✨", r.x + r.w - 24, r.y + 20);
  }
  // Moisture meter along the bottom of the bed.
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  roundRect(ctx, r.x + 8, r.y + r.h - 9, r.w - 16, 5, 3);
  ctx.fill();
  ctx.fillStyle = "#3fa7e0";
  if (plot.water > 0.02) {
    roundRect(ctx, r.x + 8, r.y + r.h - 9, (r.w - 16) * plot.water, 5, 3);
    ctx.fill();
  }
  // Ready beds pulse a golden ring so the harvest moment is obvious.
  if (isReady(plot)) {
    const pulse = 0.55 + 0.35 * Math.sin(now / 280 + index);
    ctx.strokeStyle = `rgba(255, 196, 0, ${pulse})`;
    ctx.lineWidth = 4;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.stroke();
    ctx.font = "bold 13px sans-serif";
    ctx.fillStyle = "#7a4d00";
    ctx.fillStyle = "#fff3b0";
    ctx.textAlign = "center";
    ctx.fillText("★ READY ★", cx, r.y + 16);
    ctx.textAlign = "left";
  }
}

function drawEmptyBed(ctx, cx, baseY, water) {
  ctx.font = "13px sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.textAlign = "center";
  ctx.fillText(water > 0.3 ? "moist soil" : "empty bed", cx, baseY - 14);
  ctx.textAlign = "left";
}

// One plant, drawn by stage so growth is visible between screenshots.
function drawPlant(ctx, plot, cx, baseY, r, now, index) {
  const crop = CROPS[plot.cropId];
  const g = growthOf(plot);
  const sway = Math.sin(now / 700 + index * 1.7) * (g > 0.1 ? 2 : 0);
  const stemH = 12 + g * (r.h - 52);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(2, 2 + g * 3);
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - stemH * 0.6, cx + sway * 1.6, baseY - stemH);
  ctx.stroke();
  const topX = cx + sway * 1.6;
  const topY = baseY - stemH;
  if (g <= 0.02) {
    // Stage 0: three little seeds on the soil.
    ctx.fillStyle = "#f3e2b3";
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, baseY - 4, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Leaves grow with the plant.
  ctx.fillStyle = crop.leaf;
  const leafPairs = g < 0.34 ? 1 : g < 0.72 ? 2 : 3;
  for (let i = 0; i < leafPairs; i++) {
    const ly = baseY - stemH * (0.3 + 0.25 * i);
    const size = 7 + g * 9;
    leaf(ctx, cx - 3, ly, -size, size * 0.55);
    leaf(ctx, cx + 3, ly - 3, size, size * 0.55);
  }
  if (g < 0.34) return; // sprout: stem + first leaves only
  if (plot.cropId === "carrot" || plot.cropId === "radish") {
    // Root crops show shoulders early and the root itself when ready.
    if (g >= 1) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 6, plot.cropId === "carrot" ? 6 : 10, plot.cropId === "carrot" ? 13 : 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 3, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (g < 0.72) return; // growing: leafy, no fruit yet
  // Budding and ready: fruit / flower appears and swells.
  const fruitR = (g < 1 ? 6 : 10) + (plot.cropId === "pumpkin" ? 7 : 0);
  const spots = plot.cropId === "pumpkin" || plot.cropId === "sunflower"
    ? [[topX, topY - 4]]
    : [[topX - 11, topY + 8], [topX + 11, topY + 10], [topX, topY - 5]];
  for (const [fx, fy] of spots) {
    if (plot.cropId === "sunflower") drawSunflower(ctx, fx, fy, fruitR + 3);
    else if (plot.cropId === "corn") drawCornCob(ctx, fx, fy, fruitR);
    else if (plot.cropId === "berry") drawBerryCluster(ctx, fx, fy, fruitR, crop.fruit);
    else {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(fx, fy, fruitR * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.arc(fx - fruitR * 0.25, fy - fruitR * 0.25, fruitR * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function leaf(ctx, x, y, dx, dy) {
  ctx.beginPath();
  ctx.ellipse(x + dx / 2, y - dy / 2, Math.abs(dx) / 1.6, dy / 1.6, dx > 0 ? -0.5 : 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSunflower(ctx, x, y, r) {
  ctx.fillStyle = "#ffb300";
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.42, r * 0.24, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#6d4c1e";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
}

function drawCornCob(ctx, x, y, r) {
  ctx.fillStyle = "#f6c945";
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.55, r * 1.05, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(160,110,0,0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.4, y - r * 0.6);
  ctx.lineTo(x + r * 0.5, y + r * 0.6);
  ctx.stroke();
}

function drawBerryCluster(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  for (const [dx, dy] of [[-5, 2], [5, 2], [0, -5], [-3, 7], [4, 8]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWeeds(ctx, r) {
  ctx.strokeStyle = "#8a9a2e";
  ctx.lineWidth = 2;
  for (const dx of [14, r.w - 16, 24]) {
    ctx.beginPath();
    ctx.moveTo(r.x + dx, r.y + r.h - 12);
    ctx.quadraticCurveTo(r.x + dx + 4, r.y + r.h - 30, r.x + dx - 3, r.y + r.h - 38);
    ctx.stroke();
  }
  ctx.font = "13px sans-serif";
  ctx.fillText("🌿", r.x + 6, r.y + 18);
}

function drawPests(ctx, r, now) {
  ctx.font = "13px sans-serif";
  const bob = Math.sin(now / 300) * 2;
  ctx.fillText("🐛", r.x + r.w - 24, r.y + r.h - 22 + bob);
}

// The watering can in hand, tilted over the bed being watered, with a
// fan of droplets — the hero image of the cover screenshot.
function drawWatering(ctx, canvas, state, now) {
  const r = plotRect(canvas, state.wateringPlot);
  const cx = r.x + r.w / 2;
  const cy = r.y + 6;
  ctx.save();
  ctx.translate(cx + 26, cy - 6);
  ctx.rotate(0.5);
  // Can body.
  ctx.fillStyle = "#2f9fd8";
  roundRect(ctx, -30, -16, 52, 32, 7);
  ctx.fill();
  ctx.fillStyle = "#1c6f9c";
  roundRect(ctx, -30, -16, 52, 9, 7);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = "#2f9fd8";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-28, 4);
  ctx.lineTo(-52, 20);
  ctx.stroke();
  ctx.fillStyle = "#1c6f9c";
  ctx.beginPath();
  ctx.ellipse(-54, 22, 8, 5, 0.7, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = "#1c6f9c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(24, -2, 13, -1.1, 1.4);
  ctx.stroke();
  ctx.restore();
  // Droplets falling from the spout onto the bed.
  ctx.fillStyle = "rgba(64, 164, 255, 0.85)";
  for (let i = 0; i < 16; i++) {
    const t = ((now / 9 + i * 37) % 90) / 90;
    const dx = cx - 34 + (i % 5) * 9 + Math.sin(i * 3.1) * 5;
    const dy = cy + 16 + t * (r.h - 30);
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.6, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = "26px sans-serif";
  ctx.fillText("💧", cx - 58, cy + 34);
}

function mixColour(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}
