// Emberfall Deck — tiny WebAudio synth: no audio files, every sound is an
// oscillator envelope. Cards snap, hits thud, the boss tolls.
let ctx = null;
function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const amp = ac.createGain(); amp.gain.value = gain;
  const filter = ac.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const SFX = {
  card() { tone(620, 0.07, "triangle", 0.06, 900); },
  hit() { noise(0.09, 0.14); tone(160, 0.1, "square", 0.05, 70); },
  bigHit() { noise(0.2, 0.2); tone(110, 0.28, "sawtooth", 0.1, 45); },
  block() { tone(340, 0.09, "triangle", 0.09, 260); },
  hurt() { tone(220, 0.16, "sawtooth", 0.08, 110); noise(0.08, 0.08); },
  heal() { tone(523, 0.14, "sine", 0.08); tone(784, 0.2, "sine", 0.08, null, 0.09); },
  energy() { tone(880, 0.1, "sine", 0.07, 1320); },
  power() { tone(392, 0.2, "triangle", 0.09); tone(587, 0.26, "triangle", 0.09, null, 0.1); },
  kill() { tone(300, 0.3, "sawtooth", 0.08, 50); noise(0.25, 0.1); },
  deny() { tone(150, 0.12, "square", 0.06, 120); },
  endTurn() { tone(440, 0.08, "triangle", 0.05, 330); },
  coin() { tone(988, 0.08, "square", 0.05); tone(1319, 0.16, "square", 0.05, null, 0.06); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.1, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, "triangle", 0.1, null, i * 0.16)); },
  step() { tone(500, 0.06, "triangle", 0.05, 700); },
};

export function playSfxQueue(state) {
  for (const name of state.sfx.splice(0)) {
    if (SFX[name]) SFX[name]();
  }
}
