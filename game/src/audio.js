// Tiny procedural WebAudio sounds: no audio files, nothing to download.
// The context only starts after a real user gesture, so the game is silent
// until the player first clicks or presses a key.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Find chime climbs a pentatonic ladder as the combo grows.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
export function findChime(combo) {
  const base = LADDER[Math.min(combo, LADDER.length - 1)];
  tone(base, 0, 0.32, 'sine', 0.16);
  tone(base * 2, 0.02, 0.22, 'sine', 0.05);
}

export function wrongBuzz() {
  tone(146.83, 0, 0.22, 'sawtooth', 0.05);
  tone(138.59, 0.03, 0.22, 'sawtooth', 0.05);
}

export function hintPing() {
  tone(987.77, 0, 0.3, 'triangle', 0.1);
  tone(1318.51, 0.09, 0.34, 'triangle', 0.08);
}

export function winArpeggio() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.13));
}

export function loseTone() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.42, 'triangle', 0.1));
}

export function uiClick() {
  tone(740, 0, 0.08, 'triangle', 0.06);
}
