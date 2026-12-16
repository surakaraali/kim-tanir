// Sesler tarayıcıda üretilir, dosya yok. Müzik bizim yazdığımız 8 ölçülük bir müzik kutusu valsi.
const KEY = 'kimTanirSound';
let on = localStorage[KEY] !== 'off';
let ctx = null;
let out = null;
let timer = null;
let barAt = 0;
let bar = 0;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = on ? 1 : 0;
    out.connect(ctx.destination);
  }
  if (ctx.state === 'suspended' && on) ctx.resume();
  return ctx;
}

function tone(freq, at, dur, vol, type = 'sine', slideTo) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.05);
}

// Müzik kutusu çanı: temel ses + hızla sönen üst sesler.
function bell(m, at, dur = 1, vol = 0.12) {
  tone(hz(m), at, dur, vol);
  tone(hz(m) * 2, at, dur * 0.4, vol * 0.25);
  tone(hz(m) * 4.02, at, dur * 0.15, vol * 0.08);
}

const play = (fn) => {
  if (!on || !audio()) return;
  fn(ctx.currentTime + 0.01);
};

export const sfx = {
  tap: () => play((t) => tone(700, t, 0.09, 0.08, 'triangle', 500)),
  right: () => play((t) => { bell(84, t, 0.6, 0.12); bell(88, t + 0.09, 0.8, 0.12); }),
  climb: () => play((t) => [72, 76, 79, 84, 88].forEach((m, i) => bell(m, t + i * 0.07, 0.7, 0.1))),
  wrong: () => play((t) => { tone(240, t, 0.28, 0.14, 'triangle', 150); tone(180, t + 0.12, 0.3, 0.1, 'triangle', 120); }),
  hang: () => play((t) => { bell(79, t, 0.5, 0.1); bell(91, t + 0.12, 0.9, 0.08); }),
  finish: () => play((t) => {
    [72, 76, 79, 84].forEach((m, i) => bell(m, t + i * 0.12, 0.8, 0.1));
    [72, 76, 79, 84, 88].forEach((m) => bell(m, t + 0.6, 1.6, 0.06));
  }),
};

// 3/4 vals, do majör. Her ölçü: [ezgi notaları (vuruş başına), bas, akor].
const TUNE = [
  [[76, 79, 84], 48, [64, 67]],
  [[83, null, 79], 43, [62, 67]],
  [[81, 79, 76], 45, [64, 69]],
  [[79, null, null], 48, [64, 67]],
  [[77, 81, 86], 50, [65, 69]],
  [[84, null, 81], 41, [65, 69]],
  [[83, 86, 83], 43, [62, 67]],
  [[84, null, null], 48, [64, 67]],
];
const BEAT = 0.42;

function schedule() {
  while (barAt < ctx.currentTime + 1.2) {
    const [melody, bass, chord] = TUNE[bar % TUNE.length];
    tone(hz(bass), barAt, BEAT * 2.6, 0.05);
    for (const b of [1, 2]) chord.forEach((m) => tone(hz(m), barAt + b * BEAT, BEAT * 0.9, 0.018));
    melody.forEach((m, b) => m && bell(m, barAt + b * BEAT, BEAT * 2.2, 0.05));
    barAt += BEAT * 3;
    bar++;
  }
}

function startMusic() {
  if (timer || !on || !audio()) return;
  barAt = ctx.currentTime + 0.1;
  schedule();
  timer = setInterval(schedule, 300);
}

function stopMusic() {
  clearInterval(timer);
  timer = null;
}

export const soundOn = () => on;

export function toggleSound() {
  on = !on;
  localStorage[KEY] = on ? 'on' : 'off';
  if (on) {
    if (!audio()) return on;
    out.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
    startMusic();
  } else if (ctx) {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    stopMusic();
  }
  return on;
}

// Tarayıcılar sesi ancak ilk dokunuştan sonra açar; arka plandaki sekmede müzik durur.
addEventListener('pointerup', startMusic, { once: true });
addEventListener('keydown', startMusic, { once: true });
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { stopMusic(); ctx.suspend(); } else if (on) { ctx.resume(); startMusic(); }
});
