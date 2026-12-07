type AudioApi = {
  unlock: () => void;
  shoot: (heavy: boolean) => void;
  hit: () => void;
  kill: () => void;
  super: () => void;
  ui: () => void;
  tick: (n: number) => void;
  go: () => void;
  win: () => void;
  lose: () => void;
  music: (dt: number, on: boolean, muted: boolean) => void;
};

let api: AudioApi | null = null;

export function getAudio(): AudioApi {
  if (!api) api = createAudio();
  return api;
}

function createAudio(): AudioApi {
  let ctx: AudioContext | null = null;
  let musicTimer = 0;
  let beat = 0;

  const context = () => {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  };

  const tone = (freq: number, dur: number, type: OscillatorType, gain: number, slide = 0) => {
    const c = ctx;
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  };

  const noise = (dur: number, gain: number) => {
    const c = ctx;
    if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 900;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start();
  };

  return {
    unlock() {
      context();
    },
    shoot(heavy) {
      context();
      if (heavy) {
        tone(180, 0.12, "sawtooth", 0.05, -80);
        noise(0.08, 0.04);
      } else {
        tone(520 + Math.random() * 80, 0.06, "square", 0.035, -220);
        noise(0.04, 0.025);
      }
    },
    hit() {
      context();
      tone(240, 0.07, "triangle", 0.04, -100);
    },
    kill() {
      context();
      tone(140, 0.18, "sawtooth", 0.06, -70);
      tone(420, 0.12, "square", 0.03, 180);
    },
    super() {
      context();
      tone(220, 0.22, "sawtooth", 0.06, 260);
      tone(90, 0.28, "sine", 0.05, -30);
    },
    ui() {
      context();
      tone(660, 0.05, "square", 0.03);
    },
    tick(n) {
      context();
      tone(n <= 1 ? 880 : 520, 0.07, "square", 0.04);
    },
    go() {
      context();
      tone(220, 0.16, "sawtooth", 0.06, 200);
      tone(440, 0.14, "square", 0.04, 120);
    },
    win() {
      context();
      tone(523, 0.12, "square", 0.05);
      setTimeout(() => tone(659, 0.12, "square", 0.05), 110);
      setTimeout(() => tone(784, 0.2, "square", 0.05), 220);
    },
    lose() {
      context();
      tone(300, 0.18, "triangle", 0.05, -80);
      setTimeout(() => tone(180, 0.28, "sawtooth", 0.04, -40), 160);
    },
    music(dt, on, muted) {
      if (!on || muted) return;
      if (!ctx) return;
      musicTimer -= dt;
      if (musicTimer > 0) return;
      musicTimer = beat % 4 === 0 ? 0.42 : 0.28;
      const root = beat % 8 < 4 ? 55 : 49;
      tone(root, 0.09, "sine", 0.018);
      if (beat % 2 === 0) tone(root * 4, 0.04, "square", 0.008);
      beat++;
    },
  };
}
