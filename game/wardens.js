// The garden watch: named wardens with learnable patrols. Each one
// paints their cone on the floor and carries their own suspicion
// bar, so who is forgetting you — and how fast — is always visible.
import { NOSE_KINDS } from "./campaign.js";

export const WATCH = [
  { name: "Odile March", kind: 0, role: "Master Nose, names the vial" },
  { name: "Bram", kind: 3, role: "dozes by the fountain" },
  { name: "Tove", kind: 2, role: "watches the gate, cone fixed" },
  { name: "Odo", kind: 4, role: "turns on a timer" },
  { name: "Mireille", kind: 7, role: "patrols the herb path" },
  { name: "Ansel", kind: 5, role: "searches, forgets slowest" },
  { name: "Petra", kind: 1, role: "sniffs the plume from afar" },
  { name: "Sorin", kind: 6, role: "sweeps the arcade wide" },
  { name: "Lise", kind: 8, role: "listens for sprinting" },
];
// Deterministic patrol layout per level: wardens stand on a ring of
// garden posts, facing rotates on each kind's own timer so routes
// reward patience. Same seed, same patrol — learnable, not random.
export function wardensForLevel(level, field) {
  const out = [];
  for (let i = 0; i < level.wardens; i++) {
    const seed = level.index * 7 + i * 13;
    const post = WATCH[(seed + i) % WATCH.length];
    const gx = 0.18 + ((seed * 37) % 64) / 100;
    const gy = 0.16 + ((seed * 53) % 58) / 100;
    out.push({
      name: post.name, role: post.role,
      kind: NOSE_KINDS[post.kind],
      x: field.x + gx * field.w, y: field.y + gy * field.h,
      homeX: field.x + gx * field.w, homeY: field.y + gy * field.h,
      facing: (seed % 8) * Math.PI / 4,
      turnEveryS: 2.6 + (seed % 5) * 0.7,
      turnInS: 1 + (seed % 4),
      suspicion: 0, state: "patrolling",
      hue: [8, 265, 205, 150, 95, 32, 330, 180, 55][post.kind],
    });
  }
  return out;
}
// Advance patrols: Turners rotate on their timer, Sweepers swing,
// Patrollers walk their path, Dozers sleep until a sneeze, a warden
// above 70% hunts the scent ghost (where the plume says you are),
// then searches while their suspicion decays back down.
export function patrolTick(warden, dt, ghost) {
  warden.turnInS -= dt;
  if (warden.kind.kind === "Sweeper") {
    warden.facing += Math.sin(performance.now() / 1400) * dt * 0.9;
  }
  if (warden.turnInS <= 0) {
    warden.turnInS = warden.turnEveryS;
    if (warden.kind.kind !== "Watcher" && warden.kind.kind !== "Dozer") {
      warden.facing += Math.PI / 2;
    }
  }
  if (warden.kind.kind === "Patroller") {
    warden.x = warden.homeX + Math.sin(performance.now() / 2600) * 46;
  }
  if (warden.suspicion >= 70 && ghost) {
    warden.state = "hunting your scent";
    warden.facing = Math.atan2(ghost.y - warden.y, ghost.x - warden.x);
  } else if (warden.suspicion >= 35) {
    warden.state = "searching, losing you";
  } else if (warden.kind.kind === "Dozer" && warden.suspicion < 35) {
    warden.state = "dozing";
  } else {
    warden.state = "patrolling";
  }
  return warden;
}
export function stateLabel(warden) {
  if (warden.state === "dozing") return `${warden.name} · dozing`;
  if (warden.suspicion >= 35) {
    return `${warden.name} · ${Math.round(warden.suspicion)}% losing you`;
  }
  return `${warden.name} · ${warden.kind.tell}`;
}
