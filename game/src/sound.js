// Tiny WebAudio sound effects, synthesised — no audio files needed.
// Finds chime higher as the combo grows; misses thud; hints sparkle.

let audioCtx = null;

function ensureContext() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, startOffset, duration, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export function playFind(combo) {
  const base = 640 + Math.min(combo, 8) * 45;
  tone(base, 0, 0.12, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.16, "sine", 0.15);
  if (combo >= 3) tone(base * 2, 0.14, 0.18, "triangle", 0.12);
}

export function playMiss() {
  tone(150, 0, 0.18, "square", 0.08);
  tone(112, 0.08, 0.2, "square", 0.07);
}

export function playHint() {
  tone(880, 0, 0.1, "triangle", 0.12);
  tone(1174, 0.09, 0.14, "triangle", 0.12);
  tone(1568, 0.18, 0.16, "sine", 0.08);
}

export function playTick() {
  tone(1046, 0, 0.05, "square", 0.05);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.26, "sine", 0.16));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, "triangle", 0.14));
}
