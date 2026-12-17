// Scene drawing: the bright noon garden, scene-first. No coaching
// rail — the cones themselves say where is unsafe. The only text is
// the headline decision, one rule pill, wardens' own suspicion bars,
// a single slim priced strip, and the totals footer.
import { campaignTotals, NOSE_KINDS, TOOLS } from "./campaign.js";
import { plumePoints } from "./cones.js";

export const W = 1024, H = 640, PX_PER_M = 34;
export const FIELD = { x: 0, y: 52, w: W, h: 448 };
export const COVER = [
  { x: 120, y: 210, w: 190, h: 44 }, { x: 430, y: 150, w: 170, h: 44 },
  { x: 700, y: 230, w: 200, h: 44 }, { x: 250, y: 360, w: 210, h: 44 },
  { x: 620, y: 380, w: 190, h: 44 },
];
const INK = "#241a10", CREAM = "#fff6df";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
export function pill(ctx, x, y, text, bg, fg, size = 17) {
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = bg; rr(ctx, x, y, w, size + 16, (size + 16) / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textBaseline = "middle";
  ctx.fillText(text, x + 13, y + (size + 16) / 2 + 1);
  return w;
}
// One warden's painted cone: translucent amber shading the unsafe
// floor, dotted rim, hotter core near the nose. This wedge — not a
// line, not a banner — is the safety language of the whole game.
export function drawCone(ctx, warden, hot) {
  const reach = warden.kind.coneM * PX_PER_M;
  const half = warden.kind.coneDeg * Math.PI / 360;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(warden.x, warden.y);
  ctx.arc(warden.x, warden.y, reach,
    warden.facing - half, warden.facing + half);
  ctx.closePath();
  ctx.fillStyle = hot ? "rgba(232,48,28,0.34)" : "rgba(245,150,20,0.30)";
  ctx.fill();
  ctx.setLineDash([7, 6]); ctx.lineWidth = 3;
  ctx.strokeStyle = hot ? "#c81e08" : "#d96f00"; ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(warden.x, warden.y);
  ctx.arc(warden.x, warden.y, reach * 0.45,
    warden.facing - half, warden.facing + half);
  ctx.closePath();
  ctx.fillStyle = "rgba(232,48,28,0.20)"; ctx.fill();
  ctx.restore();
}
export function drawWarden(ctx, warden) {
  // Suspicion bar above the head: fill + % + falling arrow, so the
  // recovery (decay) is read at a glance, per guard, not global.
  const bw = 92, bx = warden.x - bw / 2, by = warden.y - 58;
  ctx.fillStyle = "rgba(255,246,223,0.92)";
  rr(ctx, bx - 3, by - 3, bw + 6, 24, 7); ctx.fill();
  ctx.fillStyle = "#e3d3ae"; rr(ctx, bx, by, bw, 11, 5); ctx.fill();
  ctx.fillStyle = warden.suspicion >= 70 ? "#d81f06" :
    warden.suspicion >= 35 ? "#ef7d00" : "#2e9e5b";
  if (warden.suspicion > 1) {
    rr(ctx, bx, by, bw * warden.suspicion / 100, 11, 5); ctx.fill();
  }
  ctx.fillStyle = INK; ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const arrow = warden.rising ? "▲" : "▼";
  ctx.fillText(`${Math.round(warden.suspicion)}% ${arrow}`,
    warden.x, by + 19);
  // Body: huge, saturated, readable at thumbnail size.
  ctx.beginPath(); ctx.arc(warden.x, warden.y, 34, 0, 7);
  ctx.fillStyle = `hsl(${warden.hue} 72% 42%)`; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(warden.x, warden.y - 8, 20, 0, 7);
  ctx.fillStyle = "#ffd9b0"; ctx.fill(); ctx.stroke();
  ctx.beginPath(); // hat brim + nose pointing the facing way
  ctx.ellipse(warden.x, warden.y - 20, 27, 9, 0, 0, 7);
  ctx.fillStyle = `hsl(${warden.hue} 80% 30%)`; ctx.fill(); ctx.stroke();
  const nx = warden.x + Math.cos(warden.facing) * 26;
  const ny = warden.y + Math.sin(warden.facing) * 26;
  ctx.beginPath(); ctx.arc(nx, ny, 7, 0, 7);
  ctx.fillStyle = "#e88a5a"; ctx.fill(); ctx.stroke();
  ctx.textAlign = "left";
}
export function drawGarden(ctx, state) {
  // Checker floor in noon cream and sand — bright, never murky.
  for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 16; gx++) {
    ctx.fillStyle = (gx + gy) % 2 ? "#f3dfae" : "#fbeecb";
    ctx.fillRect(gx * 64, FIELD.y + gy * 56, 64, 56);
  }
  // Fountain + gate exit.
  ctx.beginPath(); ctx.arc(512, 300, 52, 0, 7);
  ctx.fillStyle = "#7fd4e8"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = "#1d7f9e"; ctx.stroke();
  ctx.beginPath(); ctx.arc(512, 300, 30, 0, 7);
  ctx.fillStyle = "#bdeef8"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#14532d"; rr(ctx, 872, 442, 140, 58, 8); ctx.fill();
  ctx.fillStyle = CREAM; ctx.font = "bold 19px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GATE · EXIT →", 942, 472); ctx.textAlign = "left";
  // Hedge cover: cones stop here, and it reads at a glance.
  for (const r of COVER) {
    ctx.fillStyle = "#1e7d46"; rr(ctx, r.x, r.y, r.w, r.h, 20); ctx.fill();
    ctx.fillStyle = "#35a85e";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 22 + i * (r.w - 40) / 6, r.y + 14 + (i % 2) * 14,
        15, 0, 7); ctx.fill();
    }
  }
  // Cones first (they shade the floor), then plume, ghost, people.
  for (const wd of state.wardens) drawCone(ctx, wd, wd.suspicion >= 70);
  const plume = plumePoints(state.player, state.level.wind,
    state.level.wind.plumeM, PX_PER_M, state.mode);
  for (const p of plume) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
    ctx.fillStyle = `rgba(236,72,153,${0.20 * p.strength})`; ctx.fill();
  }
  if (state.ghost) { // where the watch thinks you are: downwind
    ctx.save(); ctx.setLineDash([6, 6]); ctx.lineWidth = 3;
    ctx.strokeStyle = "#7c2d12";
    ctx.beginPath(); ctx.arc(state.ghost.x, state.ghost.y, 30, 0, 7);
    ctx.stroke(); ctx.restore();
    pill(ctx, state.ghost.x - 118, state.ghost.y - 66,
      "she hunts HERE →", "#fff6df", "#7c2d12", 15);
  }
  for (const wd of state.wardens) {
    drawWarden(ctx, wd);
    ctx.font = "bold 15px system-ui, sans-serif"; ctx.textAlign = "center";
    const label = wd.suspicion >= 35 ?
      `${wd.name} · losing you` : `${wd.name} · ${wd.kind.tell}`;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = "rgba(255,246,223,0.94)";
    rr(ctx, wd.x - w / 2, wd.y + 40, w, 24, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.fillText(label, wd.x, wd.y + 53);
    ctx.textAlign = "left";
  }
  // Player with the vial on their back.
  const p = state.player;
  ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, 7);
  ctx.fillStyle = "#0f766e"; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(p.x, p.y - 8, 18, 0, 7);
  ctx.fillStyle = "#ffd9b0"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ec4899"; rr(ctx, p.x + 14, p.y - 26, 15, 24, 5); ctx.fill();
  ctx.strokeRect(p.x + 14, p.y - 26, 15, 24);
  pill(ctx, p.x - 92, p.y + 38, `you · $${state.level.vial} vial`, CREAM, INK, 15);
}
export function drawChrome(ctx, state) {
  const t = campaignTotals();
  ctx.fillStyle = "#2b1d0e"; ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 21px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("EVERY NOSE PAINTS THE FLOOR", 14, 27);
  ctx.fillStyle = CREAM; ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText(`LEVEL ${state.level.number} OF ${t.levels} · ` +
    `${state.level.garden.name} · ${state.level.wind.name}`, 428, 27);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText(`$${state.purse}`, 872, 27);
  pill(ctx, 934, 10, state.wary ? "WARY" : "CALM",
    state.wary ? "#d81f06" : "#2e9e5b", "#ffffff", 17);
  // Headline decision + number + loss, then one rule pill. No rail.
  pill(ctx, 14, 60, state.headline, "#2b1d0e", "#ffd23f", 20);
  pill(ctx, 14, 104, state.rule, "rgba(255,246,223,0.95)", INK, 16);
  if (state.banner) {
    ctx.font = "bold 26px system-ui, sans-serif";
    const w = ctx.measureText(state.banner).width + 44;
    ctx.fillStyle = "#d81f06"; rr(ctx, (W - w) / 2, 138, w, 46, 10); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    ctx.fillText(state.banner, W / 2, 162); ctx.textAlign = "left";
  }
  // Slim priced strip: three options, one line each, nothing more.
  ctx.fillStyle = "#fff6df"; ctx.fillRect(0, 500, W, 52);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(W, 500); ctx.stroke();
  const opts = state.options;
  opts.forEach((o, i) => {
    const x = 14 + i * 338;
    ctx.fillStyle = i === 0 ? "#dcf5e3" : i === 1 ? "#fff1c9" : "#ffe1d6";
    rr(ctx, x, 507, 324, 38, 9); ctx.fill();
    ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(o, x + 12, 527);
  });
  ctx.fillStyle = "#2b1d0e"; ctx.fillRect(0, 552, W, 88);
  ctx.fillStyle = CREAM; ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText("WASD move · Shift sprint (plume widens) · C crouch " +
    "(plume thins) · 1–6 tools · E gate · G almanac · T next wind · R retry",
    14, 572);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText(`${t.gardens} GARDENS × ${t.winds} WINDS = ${t.levels} LEVELS` +
    ` · ${t.districts} DISTRICTS · ${t.noseKinds} NOSE KINDS · ` +
    `${t.medals} MEDALS · BOT ${t.levels}/${t.levels} UNSEEN`, 14, 608);
}
export function drawScene(ctx, state) {
  drawGarden(ctx, state);
  drawChrome(ctx, state);
}
export function drawAlmanac(ctx, bot) {
  const t = campaignTotals();
  ctx.fillStyle = "#fbeecb"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#2b1d0e"; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 30px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("THE CONE ALMANAC — every floor, painted", 18, 34);
  const stats = [[t.levels, "levels"], [t.gardens, "gardens"],
    [t.winds, "winds"], [t.districts, "districts"],
    [t.noseKinds, "nose kinds"], [t.medals, "medals"]];
  stats.forEach(([n, label], i) => {
    const x = 18 + i * 166;
    ctx.fillStyle = "#fff6df"; rr(ctx, x, 78, 152, 74, 10); ctx.fill();
    ctx.strokeStyle = "#8a6d3b"; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = "bold 40px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.fillText(String(n), x + 76, 108);
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(label, x + 76, 140); ctx.textAlign = "left";
  });
  // 160-cell level grid: 40 gardens down, 4 winds across, repeated.
  for (let i = 0; i < t.levels; i++) {
    const gx = 18 + (i % 40) * 15, gy = 172 + Math.floor(i / 40) * 26;
    ctx.fillStyle = ["#2e9e5b", "#7fd4e8", "#f5b301", "#ec4899"][i % 4];
    rr(ctx, gx, gy, 12, 20, 3); ctx.fill();
  }
  ctx.fillStyle = INK; ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText("160 levels · 4 winds each garden · bot finishes " +
    `${bot.unseen}/${bot.levels} never noticed, worst peak ` +
    `${bot.worstPeak}%, spent $${bot.spent}`, 18, 292);
  NOSE_KINDS.forEach((k, i) => {
    const x = 18 + (i % 3) * 338, y = 312 + Math.floor(i / 3) * 62;
    ctx.fillStyle = "#fff6df"; rr(ctx, x, y, 324, 52, 9); ctx.fill();
    ctx.strokeStyle = "#8a6d3b"; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillText(`${k.kind} — ${k.tell}`, x + 12, y + 20);
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText(`cone ${k.coneM}m · ${k.coneDeg}° · names in ` +
      `${k.nameS}s · forgets ${k.decay}%/s`, x + 12, y + 40);
  });
  TOOLS.forEach((tool, i) => {
    const x = 18 + (i % 3) * 338, y = 506 + Math.floor(i / 3) * 52;
    ctx.fillStyle = "#ffe9c9"; rr(ctx, x, y, 324, 42, 9); ctx.fill();
    ctx.fillStyle = INK; ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText(`${tool.key} ${tool.name} $${tool.price} — ${tool.loss}`,
      x + 12, y + 22);
  });
}
