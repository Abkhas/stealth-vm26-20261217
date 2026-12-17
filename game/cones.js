// Cones paint the floor: every warden projects a translucent scent
// cone in the direction they face. Inside a cone the floor itself is
// unsafe — suspicion rises; outside it, suspicion visibly decays.
// Your stolen vial also trails a scent plume downwind, so a cone
// that touches the plume (not you) still starts naming the vial.
export function angleTo(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}
export function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}
// Is a point inside a warden's painted cone? Reach and half-angle
// come from the nose kind; hedges (cover rectangles) block the cone.
export function pointInCone(warden, point, pxPerM, cover = []) {
  const dx = point.x - warden.x, dy = point.y - warden.y;
  const dist = Math.hypot(dx, dy);
  if (dist > warden.kind.coneM * pxPerM) return false;
  if (angleGap(Math.atan2(dy, dx), warden.facing) >
      (warden.kind.coneDeg * Math.PI / 180) / 2) return false;
  return !cover.some((r) => segmentHitsRect(warden, point, r));
}
export function segmentHitsRect(a, b, r) {
  for (let t = 0.08; t < 0.95; t += 0.06) {
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
}
// The plume: sample points trailing downwind from the player. Sprint
// widens and lengthens it, crouching thins it, washing cuts it.
export function plumePoints(player, wind, plumeM, pxPerM, mode) {
  const reach = plumeM * pxPerM * (mode === "sprint" ? 1.35 :
    mode === "crouch" ? 0.55 : mode === "washed" ? 0.33 : 1);
  const pts = [];
  for (let t = 0.12; t <= 1.001; t += 0.11) {
    pts.push({
      x: player.x + wind.dir[0] * reach * t,
      y: player.y + wind.dir[1] * reach * t,
      r: (10 + 34 * t) * (mode === "sprint" ? 1.3 :
        mode === "crouch" ? 0.6 : 1),
      strength: 1 - t * 0.55,
    });
  }
  return pts;
}
// One tick of detection for one warden. Returns the new suspicion
// 0..100. Rising inside the cone, decaying outside it — the decay
// is the recovery chance, and it is drawn above every warden.
export function suspicionTick(warden, player, plume, dt, pxPerM, cover, opts = {}) {
  const seen = pointInCone(warden, player, pxPerM, cover);
  const smelled = !seen && plume.some((p) =>
    pointInCone(warden, p, pxPerM, cover));
  let s = warden.suspicion;
  if (seen || smelled) {
    const rate = 100 / warden.kind.nameS * (seen ? 1 : 0.62) *
      (opts.sprinting && warden.kind.kind === "Listener" ? 1.5 : 1);
    s = Math.min(100, s + rate * dt);
  } else {
    const decay = warden.kind.decay * (opts.roseWater ? 2 : 1);
    s = Math.max(0, s - decay * dt);
  }
  return { suspicion: s, seen, smelled,
    rising: seen || smelled, caught: s >= 100 };
}
// Near miss: peak suspicion 70..99 — smelled, not seen. Under 70
// the watch never noticed you and the third medal is earned.
export function verdictFor(peak) {
  if (peak >= 100) return "named";
  if (peak >= 70) return "near-miss";
  return "never-noticed";
}
export function medalsFor(peak, spent, parS, timeS) {
  let m = 1;                       // out with the vial
  if (timeS <= parS) m++;          // under par
  if (peak < 70 && spent === 0) m++; // never noticed, nothing spent
  return m;
}
