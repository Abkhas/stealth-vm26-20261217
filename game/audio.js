// Synthesized sound, no files: footsteps tell you where a warden
// is, a sneeze marks the near miss, a chime warns the wind veers.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,
      a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start(); o.stop(a.currentTime + dur);
  } catch { /* sound is a cue, never a blocker */ }
}
export function sneeze() { // the near-miss sound: heard, not seen
  tone(900, 0.09, "square", 0.08, 1400);
  setTimeout(() => tone(1400, 0.16, "square", 0.14, 500), 90);
}
export function veerChime() {
  tone(660, 0.18, "sine", 0.1);
  setTimeout(() => tone(880, 0.22, "sine", 0.1), 160);
}
export function footstep(near) {
  tone(near ? 120 : 80, 0.06, "triangle", near ? 0.09 : 0.04);
}
export function namedSting() { tone(220, 0.5, "sawtooth", 0.14, 110); }
export function unseenChime() {
  [523, 659, 784].forEach((f, i) =>
    setTimeout(() => tone(f, 0.25, "sine", 0.1), i * 130));
}
