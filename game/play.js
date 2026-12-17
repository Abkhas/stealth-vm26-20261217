// Play loop: cross the painted cones, steal the vial, reach the
// fountain gate unseen. Suspicion is per-warden and decays in view;
// peak 70..99% is a near miss (a sneeze, WARY), 100% and Odile
// March names the vial and it is hers.
import { levelAt, LEVEL_COUNT, TOOLS } from "./campaign.js";
import { plumePoints, suspicionTick, verdictFor, medalsFor } from "./cones.js";
import { wardensForLevel, patrolTick } from "./wardens.js";
import { solveCampaign } from "./bot.js";
import { drawScene, drawAlmanac, COVER, FIELD, PX_PER_M, W, H } from "./scene.js";
import { sneeze, veerChime, footstep, namedSting, unseenChime } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = W; canvas.height = H;
const keys = new Set();
let state = null;

export function newLevel(index, purse = 118) {
  const level = levelAt(((index % LEVEL_COUNT) + LEVEL_COUNT) % LEVEL_COUNT);
  return {
    level, purse, mode: "walk", wary: false, peak: 0, spent: 0,
    timeS: 0, veerInS: level.wind.veerS, over: null, almanac: false,
    player: { x: 90, y: 440 },
    wardens: wardensForLevel(level, FIELD),
    ghost: null, banner: null, sneezed: false, stepT: 0,
    headline: `Cross Odile's cone in 4s — or the $${level.vial} vial is hers`,
    rule: `Cones paint unsafe floor · scent drifts ${level.wind.name}` +
      ` ${level.wind.plumeM}m · wind veers, cones swing`,
    options: [
      "1 SPRINT the cone edge · 4s · free",
      `2 WASH $${TOOLS[0].price} · ${TOOLS[0].loss}`,
      `3 CEDAR $${TOOLS[1].price} · they sneeze, search +2s`,
    ],
  };
}
function useTool(i) {
  const tool = TOOLS[i];
  if (!tool || state.purse < tool.price || state.over) return;
  state.purse -= tool.price; state.spent += tool.price;
  if (i === 0) state.mode = "washed";
  if (i === 1) { sneeze(); for (const w of state.wardens) {
    w.suspicion = Math.max(0, w.suspicion - 45); w.turnInS += 4; } }
  if (i === 3) state.roseWater = true;
  state.banner = `${tool.name} — ${tool.effect}`;
  setTimeout(() => { if (state) state.banner = null; }, 2200);
}
function tick(dt) {
  if (!state || state.over || state.almanac) return;
  state.timeS += dt;
  const speed = keys.has("shift") ? 235 :
    keys.has("c") ? 78 : 145;
  state.mode = state.mode === "washed" ? "washed" :
    keys.has("shift") ? "sprint" : keys.has("c") ? "crouch" : "walk";
  let dx = 0, dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (dx || dy) {
    const n = Math.hypot(dx, dy);
    state.player.x = Math.max(28, Math.min(W - 28,
      state.player.x + dx / n * speed * dt));
    state.player.y = Math.max(FIELD.y + 30, Math.min(488,
      state.player.y + dy / n * speed * dt));
    state.stepT -= dt;
    if (state.stepT <= 0) { state.stepT = 0.34; footstep(speed > 200); }
  }
  // Wind veers on its timer: safe floor becomes painted floor.
  state.veerInS -= dt;
  if (state.veerInS <= 3 && !state.veerWarned) {
    state.veerWarned = true; veerChime();
    state.banner = "WIND VEERS IN 3s — cones swing, move upwind";
  }
  if (state.veerInS <= 0) {
    state = newLevel(state.level.index + 1, state.purse);
    return;
  }
  const plume = plumePoints(state.player, state.level.wind,
    state.level.wind.plumeM, PX_PER_M, state.mode);
  const tail = plume[plume.length - 1];
  state.ghost = state.peak >= 70 ? { x: tail.x, y: tail.y } : null;
  for (const w of state.wardens) {
    patrolTick(w, dt, state.ghost);
    const r = suspicionTick(w, state.player, plume, dt, PX_PER_M,
      COVER, { sprinting: state.mode === "sprint",
        roseWater: state.roseWater });
    w.suspicion = r.suspicion; w.rising = r.rising;
    state.peak = Math.max(state.peak, w.suspicion);
    if (r.caught) {
      state.over = "named"; namedSting();
      state.banner = `NAMED — Odile March takes the $${state.level.vial} vial · R retry`;
    }
  }
  if (state.peak >= 70 && !state.sneezed) {
    state.sneezed = true; state.wary = true; sneeze();
    state.banner = `NEAR MISS ${Math.round(state.peak)}% — ` +
      "she smelled you, not saw you ♪ sneeze";
  }
  // Fountain gate exit, bottom right.
  if (state.player.x > 872 && state.player.y > 430) {
    const verdict = verdictFor(state.peak);
    const medals = medalsFor(state.peak, state.spent,
      state.level.parS, state.timeS);
    state.over = verdict; unseenChime();
    state.banner = verdict === "never-noticed" ?
      `OUT UNSEEN — never noticed · ${medals} of 3 medals · T next wind` :
      `OUT — near miss ${Math.round(state.peak)}% · ${medals} of 3 medals · T next wind`;
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  tick(dt);
  if (state.almanac) drawAlmanac(ctx, solveCampaign());
  else drawScene(ctx, state);
  requestAnimationFrame(frame);
}
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k >= "1" && k <= "6") useTool(Number(k) - 1);
  if (k === "g") state.almanac = !state.almanac;
  if (k === "t") state = newLevel(state.level.index + 1, state.purse);
  if (k === "r") state = newLevel(state.level.index, state.purse);
  if (["arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  state.player.x = (e.clientX - r.left) * W / r.width;
  state.player.y = Math.max(FIELD.y + 30,
    (e.clientY - r.top) * H / r.height);
});
state = newLevel(64); // level 65, Fountain Market, East wind
requestAnimationFrame(frame);
