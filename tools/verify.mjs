// Verify honest counts, cone rules and the bot campaign.
// Run: node tools/verify.mjs — exits non-zero on any failure.
import { campaignTotals, levelAt, LEVEL_COUNT } from "../game/campaign.js";
import { pointInCone, plumePoints, suspicionTick, verdictFor }
  from "../game/cones.js";
import { solveCampaign } from "../game/bot.js";

let fails = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`);
  if (!ok) fails++;
}
const t = campaignTotals();
check("levels >= 144", t.levels >= 144, `${t.gardens}x${t.winds}=${t.levels}`);
check("medals = 3 per level", t.medals === t.levels * 3, `${t.medals}`);
check("nose kinds", t.noseKinds === 9);
check("districts", t.districts === 10);
check("shifts/hides/vials summed", t.shifts > 0 && t.hides > 0 &&
  t.vialValue > 0, `${t.shifts} shifts ${t.hides} hides $${t.vialValue}`);
const warden = { x: 0, y: 0, facing: 0, suspicion: 87,
  kind: { kind: "Master Nose", coneM: 9.5, coneDeg: 66, nameS: 2.2, decay: 9 } };
check("point inside cone", pointInCone(warden, { x: 200, y: 0 }, 34));
check("point behind warden safe", !pointInCone(warden, { x: -200, y: 0 }, 34));
check("hedge blocks cone", !pointInCone(warden, { x: 200, y: 0 }, 34,
  [{ x: 80, y: -30, w: 40, h: 60 }]));
const plume = plumePoints({ x: 0, y: 0 }, levelAt(0).wind, 9, 34, "walk");
check("plume trails downwind", plume.at(-1).x > 250);
const decayed = suspicionTick(warden, { x: -400, y: 0 }, [], 1, 34, []);
check("suspicion decays outside cone",
  decayed.suspicion === 78 && !decayed.rising, `87 -> ${decayed.suspicion}`);
const rising = suspicionTick(warden, { x: 150, y: 0 }, plume, 0.1, 34, []);
check("suspicion rises inside cone", rising.suspicion > 87 && rising.rising);
check("near-miss band", verdictFor(87) === "near-miss" &&
  verdictFor(40) === "never-noticed" && verdictFor(100) === "named");
const bot = solveCampaign();
check("bot finishes every level unseen",
  bot.unseen === LEVEL_COUNT && bot.worstPeak < 70,
  `${bot.unseen}/${bot.levels} worst peak ${bot.worstPeak}% spent $${bot.spent}`);
console.log(JSON.stringify({ totals: t, bot }));
process.exit(fails ? 1 : 0);
