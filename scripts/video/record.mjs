// Kim Tanır?'ın LinkedIn videosu: node scripts/video/record.mjs   (önce `npm run dev` açık olmalı, 127.0.0.1:8791)
// 1080x1920, 60 fps, video/kim-tanir-linkedin.mp4. Tablonun İçinde'nin kaydedicisinden uyarlandı: site başsız
// Chrome'da sanal bir saatle oynar; her ekran görüntüsü arasında zamanlayıcılar, requestAnimationFrame ve her CSS/Web
// animasyonu tam 1/60 s ilerler, kareler Mac'in kendi H.264 kodlayıcısına (encode.swift) gider.
// Videodaki ağaç ve arkadaşlar uydurma isimlerle yerel veritabanında kurulur; gerçek kullanıcı verisi görünmez.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:8791';
const FPS = 60;
const F = { w: 405, h: 720, dpr: 8 / 3, mobile: true };
const OUT = join(ROOT, 'video', 'kim-tanir-linkedin.mp4');
const STILLS = +process.env.STILLS || 0; // STILLS=30 her 30. kareyi JPEG olarak da kaydeder, kurguyu kontrol için
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Ağacın sahibinin cevapları (0/1) ve ağaca önceden top asan uydurma arkadaşlar: [isim, doğru sayısı].
const ANSWERS = [1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0];
const FRIENDS = [['Ahmet', 18], ['Selin', 12], ['Can', 6], ['Ece', 15], ['Mert', 9], ['Lale', 3], ['Kerem', 11]];
const opt = (q) => `.opt[data-c="${ANSWERS[q]}"]`;

async function film() {
  // 1. Ana sayfa: kar yağıyor, toplar dallarına tırmanıyor.
  await load('/', "!!document.querySelector('.scene svg .ball')");
  await play(2.6);

  // 2. Ağacı kurmak: ad ve ilk iki soru kamerada.
  caption('Önce 20 soruyu kendin için cevapla', false, 'bottom');
  await act([['a[href="/kur"]', { glide: 0.3, click: true, rest: 0.5 }], ['[data-kind=friends]', { glide: 0.2, click: true, rest: 0.3 }], ['#name', { glide: 0.2, click: true, type: 'Defne', rest: 0.2 }],
    ['#f button', { glide: 0.2, click: true, rest: 0.7 }], [opt(0), { glide: 0.3, click: true, rest: 0.75 }], [opt(1), { glide: 0.3, click: true, rest: 0.6 }]]);
  // Kamera dışında 19. soruya kadar ileri, sonuncusu kamerada.
  await js(`localStorage.kimTanirDraft = ${JSON.stringify(JSON.stringify({ kind: 'friends', name: 'Defne', answers: ANSWERS.slice(0, 19), step: 20 }))}`);
  await load('/kur', "!!document.querySelector('.opt')");
  caption('Önce 20 soruyu kendin için cevapla', true, 'bottom');
  await act([[opt(19), { glide: 0.3, click: true, rest: 0 }]]);
  await stepUntil(waitFor("!!document.querySelector('#share')"));
  const id = await js('location.pathname.split("/")[2]');

  // 3. Link panoya kopyalanır.
  caption('');
  await act([['#share', { glide: 0.5, wait: 0.5, click: true, rest: 1.6 }]]);

  // Kamera dışında: ağaca 7 uydurma arkadaş top asar.
  for (const [name, right] of FRIENDS) {
    const token = crypto.randomUUID();
    await api('POST', `/api/trees/${id}/balls`, { name }, token);
    for (let q = 0; q < 20; q++) await api('POST', `/api/trees/${id}/answer`, { q, choice: q < right ? ANSWERS[q] : 1 - ANSWERS[q] }, token);
  }

  // 4. Arkadaşın telefonu: davet, adını yazıp topunu asıyor.
  await js('localStorage.clear(); sessionStorage.clear()');
  await load(`/a/${id}`, "!!document.querySelector('#join')");
  caption('Arkadaşın linki açıp topunu asar', true, 'bottom');
  await play(0.6);
  await act([['#join #name', { glide: 0.3, click: true, type: 'Zeynep', rest: 0.3 }], ['#join button', { glide: 0.3, click: true, rest: 0.2 }]]);
  await caption('');
  await play(1.1);

  // Kamera dışında 17 soru doğru cevaplanır (8. kat), oyun kaldığı yerden sürer.
  const token = await js('localStorage.kimTanirToken');
  for (let q = 0; q < 17; q++) await api('POST', `/api/trees/${id}/answer`, { q, choice: ANSWERS[q] }, token);
  await load(`/a/${id}`, "!!document.querySelector('#play')");
  await js("document.querySelector('#play').click()");
  await stepUntil(waitFor("!!document.querySelector('.opt')"));

  // 5. Son üç soru: bildikçe top tırmanır, sonuncusunda tepeye ulaşır.
  caption('Bildikçe topu ağacın tepesine tırmanır', true);
  await play(0.5);
  await act([[opt(17), { glide: 0.5, click: true, rest: 2.1 }], [opt(18), { glide: 0.4, click: true, rest: 1.7 }], [opt(19), { glide: 0.4, click: true, rest: 2.1 }]]);

  // 6. Oyun biter: çocuklar merdivenle gelip topu ulaştığı kata asar, havai fişekler.
  caption('');
  await play(8.6);

  // 7. Kapanış kartı.
  await js('__end()');
  await play(3.2);
}

async function api(method, path, body, token) {
  const res = await fetch(ORIGIN + path, { method, headers: { 'Content-Type': 'application/json', 'X-Token': token }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json();
}
const caption = (text, instant = false, at = 'top') => js(`__caption(${JSON.stringify(text)}, ${instant}, ${JSON.stringify(at)})`);

// A pointer on a computer, a finger on the phone. Each step: [selector, { glide, wait, click, type, rest }]. The
// pointer glides onto the element (found again every frame, so it follows anything that moves), may click it and
// type into it, then rests. On the phone there is nothing to see while gliding; a tap ring marks each click.
// leave: the last click opens another page, so filming stops on the press and the click lands off camera.
async function act(steps, { leave = false, tail = 0 } = {}) {
  let t = 0;
  const plan = steps.map(([sel, o]) => {
    const s = { sel, from: t, glide: o.glide ?? 0.6, text: o.type || '' };
    t += s.glide + (o.wait ?? 0.1);
    if (o.click) { s.press = t; t += 0.08; }
    if (s.text) { s.typeAt = t + 0.15; t = s.typeAt + typed(s.text, s.text.length); }
    t += o.rest ?? 0;
    return s;
  });
  const last = plan.at(-1);
  const end = leave ? last.press + 0.1 : t + tail;
  let pos = [F.w * 0.74, F.h * 1.04], start = pos, cur = null, done = 0;
  const hit = (a, b) => b !== undefined && Math.abs(a - b) < 0.5 / FPS;
  const centre = (sel) => js(`(() => { const r = document.querySelector(${JSON.stringify(sel)})?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  await play(end, async (time) => {
    const s = plan.findLast((x) => x.from <= time + 1e-9);
    if (s !== cur) { // the last letter falls due on the very frame the next step starts
      if (cur?.text && done < cur.text.length) await send('Input.insertText', { text: cur.text.slice(done) });
      cur = s; start = pos; done = 0;
    }
    const to = (await centre(s.sel)) ?? pos; // tıklanan öğe sayfa değişince kaybolur: işaret olduğu yerde kalır
    const e = s.glide ? ease(Math.min(1, (time - s.from) / s.glide)) : 1;
    pos = [start[0] + (to[0] - start[0]) * e, start[1] + (to[1] - start[1]) * e];
    let code = '';
    if (F.mobile) {
      if (s.press !== undefined) code += `__tapAt(${to[0]}, ${to[1]}, ${((time - s.press + 0.25) / 0.5).toFixed(3)});`;
      if (hit(time, s.press) && !(leave && s === last)) code += `(() => { const el = document.querySelector(${JSON.stringify(s.sel)}); el.matches('input, textarea') ? el.focus({ preventScroll: true }) : el.click(); })();`;
    } else {
      await mouse('mouseMoved', pos[0], pos[1]);
      if (hit(time, s.press)) await mouse('mousePressed', pos[0], pos[1]);
      if (hit(time, s.press + 0.07) && !(leave && s === last)) await mouse('mouseReleased', pos[0], pos[1]);
      code += `__cursor(${pos[0]}, ${pos[1]}, ${s.press !== undefined && time >= s.press && time < s.press + 0.07});`;
    }
    if (s.text && time >= s.typeAt) {
      let n = 0;
      while (n < s.text.length && typed(s.text, n + 1) <= time - s.typeAt) n++;
      if (n > done) { await send('Input.insertText', { text: s.text.slice(done, n) }); done = n; }
    }
    return code;
  });
  if (!leave) return;
  if (F.mobile) await js(`document.querySelector(${JSON.stringify(last.sel)}).click()`);
  else await mouse('mouseReleased', pos[0], pos[1]);
}
// seconds to type the first n characters: about 17 a second, a little uneven, a short pause after a space
function typed(text, n) {
  let t = 0;
  for (let i = 0; i < n; i++) t += (0.045 + 0.03 * ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1) + (text[i - 1] === ' ' ? 0.05 : 0);
  return t;
}

// A tour page: wait for its painting, load its crops into the cache, optionally settle the camera on a stop
// off camera, then film the scroll path [[seconds, scroll units], ...].
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ── In the page, before any of its own scripts: the virtual clock and the pointer ──

function clock() {
  let now = 0;
  const realTimeout = setTimeout.bind(window);
  const base = Date.now();
  performance.now = () => now;
  Date.now = () => base + now;
  const rafs = new Map(), timers = new Map();
  let rafId = 0, timerId = 0;
  window.requestAnimationFrame = (cb) => (rafs.set(++rafId, cb), rafId);
  window.cancelAnimationFrame = (id) => rafs.delete(id);
  const add = (cb, ms, args, every) => (timers.set(++timerId, { at: now + Math.max(0, +ms || 0), cb, args, every }), timerId);
  window.setTimeout = (cb, ms, ...args) => add(cb, ms, args, 0);
  window.setInterval = (cb, ms, ...args) => add(cb, ms, args, Math.max(1, +ms || 0));
  window.clearTimeout = window.clearInterval = (id) => timers.delete(id);
  const born = new WeakMap();
  window.__clock = {
    async advance(ms) {
      const end = now + ms;
      for (;;) { // timers due in this step, in order
        let id = 0, t = null;
        for (const [k, v] of timers) if (v.at <= end && (!t || v.at < t.at)) { id = k; t = v; }
        if (!t) break;
        now = Math.max(now, t.at);
        if (t.every) t.at += t.every; else timers.delete(id);
        try { typeof t.cb === 'function' ? t.cb(...t.args) : (0, eval)(t.cb); } catch (e) { console.error(e); }
        await new Promise((r) => realTimeout(r, 0)); // let promise chains and other tasks it started run
      }
      now = end;
      const cbs = [...rafs.values()]; rafs.clear();
      for (const cb of cbs) try { cb(now); } catch (e) { console.error(e); }
      // CSS transitions and Web Animations: each runs from the virtual moment it was first seen
      for (const a of document.getAnimations()) {
        try {
          if (!born.has(a)) born.set(a, now);
          const t = now - born.get(a), endTime = a.effect?.getComputedTiming().endTime;
          if (Number.isFinite(endTime) && t >= endTime) { if (a.playState !== 'finished') a.finish(); }
          else { if (a.playState !== 'paused') a.pause(); a.currentTime = t; }
        } catch (e) { console.error(e); }
      }
      await new Promise((r) => realTimeout(r, 0));
      return now;
    },
  };
  const layer = () => {
    let el = document.getElementById('__rec');
    if (!el) {
      el = document.createElement('div');
      el.id = '__rec';
      el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none';
      el.innerHTML = '<svg id="__cur" width="24" height="24" viewBox="0 0 24 24" style="position:absolute;left:0;top:0;display:none;overflow:visible;transform-origin:5px 2.5px;filter:drop-shadow(0 2px 3px rgb(0 0 0 / .4))"><path d="M5 2.5v16.8l4.3-4.1 2.9 6.6 2.7-1.2-2.9-6.5h5.9z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'
        + '<div id="__tap" style="position:absolute;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgb(20 33 61 / .16);border:2px solid rgb(20 33 61 / .55);opacity:0"></div>';
      document.documentElement.append(el);
    }
    return el;
  };
  window.__cursor = (x, y, down) => {
    const c = layer().querySelector('#__cur');
    c.style.display = 'block';
    c.style.transform = `translate(${x - 5}px, ${y - 2.5}px) scale(${down ? 0.86 : 1})`;
  };
  window.__tapAt = (x, y, p) => {
    const el = layer().querySelector('#__tap');
    el.style.opacity = p <= 0 || p >= 1 ? 0 : Math.min(1, (1 - p) * 1.8);
    el.style.transform = `translate(${x}px, ${y}px) scale(${0.55 + p * 0.6})`;
  };
  // Kim Tanır?'a özel: üstte kısa yazı ve kapanış kartı. Yazı tipleri sayfanın kendi yazı tipleri.
  window.__caption = (text, instant, at) => {
    let el = document.getElementById('__cap');
    if (!el) {
      el = document.createElement('div');
      el.id = '__cap';
      el.style.cssText = 'position:absolute;left:0;right:0;top:74px;margin:0 auto;width:fit-content;max-width:340px;padding:9px 16px;border-radius:14px;background:rgb(13 23 48 / .88);color:#fff;font:600 17px/1.3 "Shantell Sans","Baloo 2",sans-serif;text-align:center;box-shadow:0 6px 18px rgb(0 0 0 / .25);transition:opacity .35s, transform .35s;opacity:0;transform:translateY(-6px)';
      layer().append(el);
    }
    if (instant) el.style.transition = 'none';
    el.style.top = at === 'bottom' ? 'auto' : '74px';
    el.style.bottom = at === 'bottom' ? '8px' : 'auto';
    if (text) el.textContent = text;
    el.style.opacity = text ? 1 : 0;
    el.style.transform = text ? 'none' : 'translateY(-6px)';
    if (instant) { void el.offsetWidth; el.style.transition = 'opacity .35s, transform .35s'; }
  };
  window.__end = () => {
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:10px;padding:0 32px;text-align:center;background:rgb(13 23 48 / .86);color:#fff;opacity:0;transition:opacity .6s';
    el.innerHTML = '<div style="font:700 52px/1.1 \'Shantell Sans\',sans-serif">Kim Tanır?</div>'
      + '<div style="font:500 19px/1.4 \'Baloo 2\',sans-serif;color:#dbe4f2">Arkadaşların seni ne kadar tanıyor?</div>'
      + '<div style="margin-top:18px;font:600 20px/1.3 \'Baloo 2\',sans-serif;color:#f2c14e">kimtanir.surakaraali.dev</div>';
    layer().append(el);
    void el.offsetWidth;
    el.style.opacity = 1;
  };
  // Videoda ses düğmesi anlamsız: gizli.
  addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#sound{display:none!important}'; document.head.append(s); });
}

// ── Tesisat: Chrome'a DevTools protokolüyle bağlanmak ve kodlayıcı ──

const profile = mkdtempSync(join(tmpdir(), 'kimtanir-video-'));
const PORT = 9480 + Math.floor(Math.random() * 100);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--hide-scrollbars', '--mute-audio', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; !targets; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch (e) { if (i > 80) throw e; await sleep(250); }
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map(), listeners = new Map();
ws.addEventListener('message', ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(`${p.method}: ${m.error.message}`)) : p.resolve(m.result);
  } else if (m.method === 'Runtime.exceptionThrown') console.error('page:', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.error('page:', m.params.args.map((a) => a.value ?? a.description).join(' '));
  else for (const f of listeners.get(m.method)?.splice(0) ?? []) f(m.params);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  const t = setTimeout(() => { pending.delete(id); reject(new Error(`${method}: 60 s içinde cevap gelmedi`)); }, 60000);
  pending.set(id, { resolve: (v) => (clearTimeout(t), resolve(v)), reject: (e) => (clearTimeout(t), reject(e)), method });
  ws.send(JSON.stringify({ id, method, params }));
});
const once = (method) => new Promise((r) => { if (!listeners.has(method)) listeners.set(method, []); listeners.get(method).push(r); });
async function js(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}
async function waitFor(expr, timeout = 30000) {
  for (const t0 = Date.now(); !(await js(expr).catch(() => false));) {
    if (Date.now() - t0 > timeout) throw new Error(`timed out waiting for ${expr}`);
    await sleep(50);
  }
}
async function load(path, ready) {
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: ORIGIN + path });
  await Promise.race([loaded, sleep(30000).then(() => { throw new Error(`${path} did not load`); })]);
  await waitFor('document.fonts.ready.then(() => true)');
  await waitFor(ready);
}
// run the page clock, off camera, until something happens; a navigation throws away the page mid-call
async function stepUntil(promise, timeout = 20000) {
  let done = false;
  promise.then(() => { done = true; });
  for (const t0 = Date.now(); !done; await sleep(20)) {
    if (Date.now() - t0 > timeout) throw new Error('timed out waiting off camera');
    await js(`__clock.advance(${1000 / FPS})`).catch(() => {});
  }
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: F.w, height: F.h, deviceScaleFactor: F.dpr, mobile: F.mobile });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Browser.grantPermissions', { origin: ORIGIN, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${clock})()` });

// kodlayıcı, encode.swift her değiştiğinde bir kez derlenir
const swift = join(HERE, 'encode.swift');
const bin = join(tmpdir(), `kimtanir-encode-${statSync(swift).mtimeMs}`);
if (!existsSync(bin)) execFileSync('xcrun', ['swiftc', '-O', '-o', bin, swift], { stdio: 'inherit' });
mkdirSync(dirname(OUT), { recursive: true });
const W = Math.round(F.w * F.dpr), H = Math.round(F.h * F.dpr);
const enc = spawn(bin, [OUT, W, H, FPS, 16_000_000], { stdio: ['pipe', 'inherit', 'inherit'] });
let frames = 0;
const t0 = Date.now();
const stills = OUT.replace(/\.mp4$/, '-stills');
if (STILLS) { rmSync(stills, { recursive: true, force: true }); mkdirSync(stills); }

// film one stretch: before each frame, step(t) may return page code to run first (scroll, pointer)
async function play(seconds, step = () => '') {
  for (let i = 0; i < Math.round(seconds * FPS); i++) {
    const pre = await step(i / FPS);
    await js(`${pre || ''};__clock.advance(${1000 / FPS})`);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true });
    const jpg = Buffer.from(data, 'base64'), head = Buffer.alloc(4);
    head.writeUInt32BE(jpg.length);
    if (!enc.stdin.write(Buffer.concat([head, jpg]))) await Promise.race([new Promise((r) => enc.stdin.once('drain', r)), new Promise((_, no) => enc.once('exit', () => no(new Error('kodlayıcı durdu'))))]);
    if (STILLS && frames % STILLS === 0) writeFileSync(join(stills, `${String(frames).padStart(5, '0')}.jpg`), jpg);
    if (++frames % 120 === 0) console.log(`${frames} frames (${(frames / FPS).toFixed(0)} s of video) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}


try {
  await film();
} finally {
  enc.stdin.end();
  await new Promise((r) => enc.on('close', r));
  ws.close();
  const gone = new Promise((r) => chrome.once('exit', r));
  chrome.kill();
  await gone; // Chrome kapanana kadar profiline yazar
  rmSync(profile, { recursive: true, force: true });
}
