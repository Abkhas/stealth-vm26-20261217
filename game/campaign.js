// EVERY NOSE PAINTS THE FLOOR — campaign data: 40 perfume gardens,
// each played in 4 winds. Every total the sheet prints is summed
// from these tables by campaignTotals(), never typed a second time.
export const WINDS = [
  { name: "East wind", dir: [1, 0], plumeM: 9, veerS: 18, nameS: 2.8, coneDeg: 54 },
  { name: "South wind", dir: [0, 1], plumeM: 10, veerS: 16, nameS: 2.6, coneDeg: 58 },
  { name: "West wind", dir: [-1, 0], plumeM: 11, veerS: 15, nameS: 2.4, coneDeg: 62 },
  { name: "North wind", dir: [0, -1], plumeM: 12, veerS: 14, nameS: 2.2, coneDeg: 66 },
];
export const DISTRICTS = [
  "Fountain Market", "Cedar Steps", "Rose Arcade", "Onion Court",
  "Glasshouse Row", "Fountain Steps", "Herb Terraces", "Vial Vaults",
  "Rain Cisterns", "The Master Garden",
];
const GARDEN_A = ["Fountain", "Cedar", "Rose", "Onion", "Glass",
  "Herb", "Vial", "Rain", "Amber", "Mint"];
const GARDEN_B = ["Market", "Steps", "Arcade", "Court"];
export const GARDENS = GARDEN_A.flatMap((a, i) =>
  GARDEN_B.map((b, j) => ({
    name: `${a} ${b}`,
    district: DISTRICTS[(i + j) % DISTRICTS.length],
    wardens: 4 + ((i * 4 + j) % 4),          // 4..7 wardens on shift
    hides: 5 + ((i * 3 + j * 2) % 6),        // 5..10 hedge hides
    vial: 300 + ((i * 4 + j) % 9) * 50,      // $300..$700 vial
    parS: 38 + ((i + j * 3) % 22),
  })));
// Nine nose kinds. Each one paints a different cone on the floor:
// reach, width, naming speed and decay all differ, and the tell is
// the word printed under the warden so a patrol can be learned.
export const NOSE_KINDS = [
  { kind: "Master Nose", tell: "names it fastest", coneM: 9.5, coneDeg: 66, nameS: 2.2, decay: 9 },
  { kind: "Sniffer", tell: "smells twice as far", coneM: 12, coneDeg: 44, nameS: 3.0, decay: 11 },
  { kind: "Watcher", tell: "cone never moves", coneM: 8, coneDeg: 60, nameS: 2.8, decay: 14 },
  { kind: "Dozer", tell: "wakes on a sneeze", coneM: 6, coneDeg: 50, nameS: 3.4, decay: 18 },
  { kind: "Turner", tell: "turns on a timer", coneM: 8.5, coneDeg: 56, nameS: 2.9, decay: 12 },
  { kind: "Searcher", tell: "forgets slowest", coneM: 8, coneDeg: 62, nameS: 2.7, decay: 6 },
  { kind: "Sweeper", tell: "cone sweeps wide", coneM: 7.5, coneDeg: 84, nameS: 3.1, decay: 13 },
  { kind: "Patroller", tell: "walks the path", coneM: 8.5, coneDeg: 54, nameS: 2.8, decay: 12 },
  { kind: "Listener", tell: "hears sprinting", coneM: 7, coneDeg: 58, nameS: 2.6, decay: 10 },
];
export const TOOLS = [
  { key: "1", name: "Wash", price: 16, loss: "lose the $60 medal", effect: "plume cut to 3m for 20s" },
  { key: "2", name: "Cedar smoke", price: 22, loss: "search +2s after", effect: "wardens sneeze, cones shut 4s" },
  { key: "3", name: "Onion rub", price: 28, loss: "purse smells, -1 medal", effect: "cones narrow 20 degrees" },
  { key: "4", name: "Rose water", price: 35, loss: "vial value -$40", effect: "suspicion decays twice as fast" },
  { key: "5", name: "Borrowed coat", price: 44, loss: "slow walk 30s", effect: "you smell like a warden" },
  { key: "6", name: "Fountain key", price: 55, loss: "one use, then gone", effect: "opens the fountain gate" },
];
export function levelAt(index) {
  const garden = GARDENS[Math.floor(index / WINDS.length) % GARDENS.length];
  const wind = WINDS[index % WINDS.length];
  return { index, number: index + 1, garden, wind,
    wardens: garden.wardens, hides: garden.hides,
    vial: garden.vial, parS: garden.parS };
}
export const LEVEL_COUNT = GARDENS.length * WINDS.length; // 160
export function campaignTotals() {
  let shifts = 0, hides = 0, vialValue = 0;
  for (let i = 0; i < LEVEL_COUNT; i++) {
    const lv = levelAt(i);
    shifts += lv.wardens; hides += lv.hides; vialValue += lv.vial;
  }
  return {
    gardens: GARDENS.length, winds: WINDS.length, levels: LEVEL_COUNT,
    districts: DISTRICTS.length, noseKinds: NOSE_KINDS.length,
    medals: LEVEL_COUNT * 3, shifts, hides, vialValue,
    tools: TOOLS.length,
  };
}
