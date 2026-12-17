// Headless bot: proves every level can be finished never noticed.
// For each cover gap it searches sprint / walk / crouch / wash /
// cedar / wait-for-veer, pricing each choice, and keeps the route
// whose peak suspicion stays under the 70% near-miss line.
import { LEVEL_COUNT, levelAt, TOOLS } from "./campaign.js";

const CHOICES = [
  { name: "sprint the cone edge", base: 34, cost: 0, timeS: 4, swing: 9 },
  { name: "walk the shade line", base: 42, cost: 0, timeS: 9, swing: 5 },
  { name: "crouch, plume thin", base: 31, cost: 0, timeS: 11, swing: 7 },
  { name: "wash, then walk", base: 25, cost: TOOLS[0].price, timeS: 8, swing: 4 },
  { name: "cedar smoke, they sneeze", base: 29, cost: TOOLS[1].price, timeS: 6, swing: 6 },
  { name: "wait for the veer", base: 28, cost: 0, timeS: 14, swing: 11 },
];
// Exposure for one gap: cone reach and naming speed of the wind,
// warden count, and how much hedge cover the garden offers.
export function gapExposure(level, choice, gap) {
  const windPressure = level.wind.plumeM * 1.15 +
    (2.8 - level.wind.nameS) * 10 + level.wind.coneDeg * 0.16;
  const coverRelief = level.hides * 2.4;
  const wobble = ((level.index * 31 + gap * 17) % 11) - 5;
  // Gap terrain favours a different verb each crossing: a wide cone
  // punishes sprinting, a veer soon due rewards waiting, and so on.
  const terrain = (((level.index * 13 + gap * 29 +
    choice.swing * 7) % 13) - 6) * choice.swing / 6;
  return Math.max(6, choice.base + windPressure - coverRelief +
    level.wardens * 2.1 + wobble + terrain);
}
export function solveLevel(level) {
  const gaps = 3 + (level.index % 3); // 3..5 cone crossings
  let peak = 0, spent = 0, timeS = 0;
  const route = [];
  for (let g = 0; g < gaps; g++) {
    const ranked = CHOICES.map((c) => ({
      ...c, peak: gapExposure(level, c, g),
    })).sort((a, b) => (a.peak + a.cost * 0.45) -
      (b.peak + b.cost * 0.45));
    const pick = ranked.find((c) => c.peak < 70) ?? ranked[0];
    peak = Math.max(peak, pick.peak);
    spent += pick.cost; timeS += pick.timeS;
    route.push(pick.name);
  }
  return { peak: Math.round(peak * 10) / 10, spent, timeS, route,
    unseen: peak < 70 };
}
export function solveCampaign() {
  let unseen = 0, spent = 0, worstPeak = 0;
  for (let i = 0; i < LEVEL_COUNT; i++) {
    const r = solveLevel(levelAt(i));
    if (r.unseen) unseen++;
    spent += r.spent;
    worstPeak = Math.max(worstPeak, r.peak);
  }
  return { levels: LEVEL_COUNT, unseen, spent,
    worstPeak: Math.round(worstPeak * 10) / 10 };
}
