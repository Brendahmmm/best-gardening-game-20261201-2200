// crops.js — Sunvale Garden crop catalogue.
// Every crop pays off on a different schedule: radishes are quick cash,
// pumpkins are slow but valuable, and each crop loves one season best.
// Growth is measured in "growth points"; a watered day in the loved
// season is worth the most, a dry day is worth almost nothing.

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const DAYS_PER_SEASON = 28;

export const CROPS = {
  radish: {
    id: "radish",
    name: "Radish",
    emoji: "🌱",
    seedCost: 4,
    sellPrice: 11,
    pointsToMature: 3,
    bestSeason: "Spring",
    leaf: "#3fae4a",
    fruit: "#e84a6f",
    blurb: "Ready in ~3 days. Quick coins.",
  },
  tomato: {
    id: "tomato",
    name: "Tomato",
    emoji: "🍅",
    seedCost: 8,
    sellPrice: 26,
    pointsToMature: 6,
    bestSeason: "Summer",
    leaf: "#2e8b3a",
    fruit: "#e23b2e",
    blurb: "Steady earner, loves Summer sun.",
  },
  carrot: {
    id: "carrot",
    name: "Carrot",
    emoji: "🥕",
    seedCost: 6,
    sellPrice: 19,
    pointsToMature: 5,
    bestSeason: "Autumn",
    leaf: "#57b84c",
    fruit: "#f07f1e",
    blurb: "Sweet roots, happiest in Autumn.",
  },
  corn: {
    id: "corn",
    name: "Golden Corn",
    emoji: "🌽",
    seedCost: 10,
    sellPrice: 34,
    pointsToMature: 7,
    bestSeason: "Summer",
    leaf: "#7ac74f",
    fruit: "#f6c945",
    blurb: "Tall and thirsty. Big Summer payoff.",
  },
  berry: {
    id: "berry",
    name: "Moon Berry",
    emoji: "🫐",
    seedCost: 12,
    sellPrice: 44,
    pointsToMature: 8,
    bestSeason: "Winter",
    leaf: "#3d7a5e",
    fruit: "#5b5bd6",
    blurb: "Rare winter berry. Slow, precious.",
  },
  pumpkin: {
    id: "pumpkin",
    name: "Pumpkin",
    emoji: "🎃",
    seedCost: 14,
    sellPrice: 58,
    pointsToMature: 10,
    bestSeason: "Autumn",
    leaf: "#4c9a3f",
    fruit: "#ef7d1a",
    blurb: "The long game. Huge Autumn harvest.",
  },
  sunflower: {
    id: "sunflower",
    name: "Sunflower",
    emoji: "🌻",
    seedCost: 7,
    sellPrice: 22,
    pointsToMature: 5,
    bestSeason: "Spring",
    leaf: "#66bb46",
    fruit: "#ffd21f",
    blurb: "Cheerful Spring bloomer.",
  },
};

export const CROP_LIST = Object.values(CROPS);

// Growth stage names shown under each bed, from bare seed to harvest.
export function stageName(growth) {
  if (growth <= 0) return "seed";
  if (growth < 0.34) return "sprout";
  if (growth < 0.72) return "growing";
  if (growth < 1) return "budding";
  return "READY!";
}

export function seasonOfDay(absoluteDay) {
  const idx = Math.floor((absoluteDay - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[idx];
}

export function dayInSeason(absoluteDay) {
  return ((absoluteDay - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOfDay(absoluteDay) {
  return Math.floor((absoluteDay - 1) / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}
