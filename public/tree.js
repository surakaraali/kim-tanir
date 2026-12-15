// Yılbaşı ağacı sahnesi (SVG). Toplar sırasına göre renk ve desen alır, katına göre dala asılır.
const NS = 'http://www.w3.org/2000/svg';
export const W = 400;
export const H = 600;
const BASE = 512; // 1. katın alt kenarı
const STEP = 41; // katlar arası
const GROUND = 562;
const R = 11; // top yarıçapı
export const BALL_COLORS = ['#e0402d', '#f2b632', '#3f7fd9', '#b452c8', '#ec6fa4', '#25b3a6', '#f27b29', '#d9dde4', '#6fc24a', '#8a5cf0'];

const tierY = (k) => BASE - (k - 1) * STEP;
const tierHalf = (k) => 178 - (k - 1) * 16.6;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent?.appendChild(node);
  return node;
}

// Sabit sözde rastgele sayı: ışıklar her açılışta aynı yerde dursun.
const rand = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

function scallopPath(k) {
  const y = tierY(k);
  const half = tierHalf(k);
  const n = Math.max(2, Math.round((2 * half) / 28));
  const seg = (2 * half) / n;
  let d = `M${200 - half} ${y}`;
  for (let i = 0; i < n; i++) d += ` Q${200 - half + seg * (i + 0.5)} ${y + 13} ${200 - half + seg * (i + 1)} ${y}`;
  return d;
}

function drawTree(svg) {
  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1730"/><stop offset=".7" stop-color="#1b2d52"/><stop offset="1" stop-color="#2c3f6b"/></linearGradient>
    <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f9a63"/><stop offset=".55" stop-color="#1f7a4c"/><stop offset="1" stop-color="#145a37"/></linearGradient>
    <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5532"/><stop offset="1" stop-color="#5b3720"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="ballClip" clipPathUnits="userSpaceOnUse"><circle cx="0" cy="${8 + R}" r="${R}"/></clipPath>
    ${BALL_COLORS.map((c, i) => `<radialGradient id="ball${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".22" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
    <radialGradient id="shade" cx=".4" cy=".35" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>`;

  el('rect', { x: -200, y: -200, width: W + 400, height: H + 400, fill: 'url(#sky)' }, svg);
  const stars = el('g', { class: 'sky-stars' }, svg);
  for (let i = 0; i < 46; i++) {
    el('circle', { cx: (rand(i) * W).toFixed(1), cy: (rand(i + 99) * 430).toFixed(1), r: (0.5 + rand(i + 7) * 1.1).toFixed(2), fill: '#fff', style: `--d:${(rand(i + 3) * 4).toFixed(2)}s` }, stars);
  }

  // Zemin: kar tepeleri ve gövde.
  el('path', { d: `M-200 ${GROUND - 6} Q60 ${GROUND - 30} 200 ${GROUND - 14} T600 ${GROUND - 10} V800 H-200Z`, fill: '#dfe8f5' }, svg);
  el('path', { d: `M-200 ${GROUND + 8} Q120 ${GROUND - 10} 260 ${GROUND + 4} T600 ${GROUND} V800 H-200Z`, fill: '#f4f8fd' }, svg);
  el('rect', { x: 186, y: BASE - 4, width: 28, height: GROUND - BASE - 6, rx: 3, fill: 'url(#trunk)' }, svg);
  drawGift(svg, 126, GROUND - 26, 34, 24, '#d63a2b', '#f6d36b');
  drawGift(svg, 236, GROUND - 20, 26, 18, '#3e7bd6', '#fff');
  drawGift(svg, 262, GROUND - 30, 22, 28, '#f2b632', '#d63a2b');

  // Katlar alttan üste: üstteki kat alttakinin tepesini örter.
  for (let k = 1; k <= 10; k++) {
    const y = tierY(k);
    const half = tierHalf(k);
    const apex = y - STEP * 1.75;
    const top = Math.max(6, half * 0.18);
    const tier = el('g', { class: 'tier', 'data-k': k }, svg);
    el('path', { d: `M${200 - top} ${apex} L${200 + top} ${apex} L${200 + half} ${y} ${scallopPath(k).replace(/^M[^Q]+/, '')} L${200 - half} ${y} Z`, fill: 'url(#leaf)' }, tier);
    // Gölge şeridi ve dallardaki kar.
    el('path', { d: `M${200 + top * 0.6} ${apex + 4} L${200 + half * 0.92} ${y - 2} L${200 + half * 0.55} ${y - 2} Z`, fill: '#0f4a2c', opacity: '.35' }, tier);
    el('path', { d: scallopPath(k), fill: 'none', stroke: '#f4f8fd', 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: '.92' }, tier);
    el('text', { x: 200 + half + 10, y: y + 4, class: 'tier-num' }, tier).textContent = k;
  }

  // Işıklar: her katta birkaç ampul, sırayla yanıp söner.
  const lights = el('g', { class: 'lights' }, svg);
  const warm = ['#ffd66b', '#ff7a6b', '#8fd3ff', '#b9ff8f', '#ffb3f0'];
  let i = 0;
  for (let k = 1; k <= 10; k++) {
    const half = tierHalf(k) * 0.78;
    const count = Math.max(1, Math.round(half / 26));
    for (let j = 0; j < count; j++, i++) {
      const x = 200 - half + ((j + 0.5) * 2 * half) / count + (rand(i) - 0.5) * 10;
      const y = tierY(k) - 18 - rand(i + 50) * 12;
      el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.3, fill: warm[i % warm.length], filter: 'url(#glow)', style: `--d:${(rand(i + 20) * 2.4).toFixed(2)}s` }, lights);
    }
  }

  // Yıldız: tepede, hafif nabız gibi parlar.
  const star = el('g', { class: 'star', transform: `translate(200 ${tierY(10) - STEP * 1.75 - 4})` }, svg);
  el('circle', { r: 30, fill: 'url(#halo)' }, star);
  const pts = Array.from({ length: 10 }, (_, j) => {
    const a = (Math.PI / 5) * j - Math.PI / 2;
    const r = j % 2 ? 7 : 16;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  el('polygon', { points: pts, fill: '#ffd34d', stroke: '#fff2b8', 'stroke-width': 1.2, filter: 'url(#glow)' }, star);
}

function drawGift(svg, x, y, w, h, box, ribbon) {
  const g = el('g', { class: 'gift' }, svg);
  el('rect', { x, y, width: w, height: h, rx: 2, fill: box }, g);
  el('rect', { x: x + w / 2 - 2.5, y, width: 5, height: h, fill: ribbon }, g);
  el('rect', { x: x - 2, y: y - 4, width: w + 4, height: 6, rx: 1.5, fill: box, filter: 'brightness(1.1)' }, g);
  el('path', { d: `M${x + w / 2} ${y - 4} q-8 -10 -11 -2 q3 5 11 2 q8 -10 11 -2 q-3 5 -11 2`, fill: 'none', stroke: ribbon, 'stroke-width': 2 }, g);
}

function drawBall(n, name, you) {
  const color = n % BALL_COLORS.length;
  const pattern = Math.floor(n / BALL_COLORS.length + n) % 4;
  const g = el('g', { class: `ball${you ? ' you' : ''}`, tabindex: 0, role: 'img' });
  const hop = el('g', { class: 'hop' }, g);
  const sway = el('g', { class: 'sway', style: `--d:${(rand(n + 5) * -3).toFixed(2)}s` }, hop);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 8, class: 'string' }, sway);
  if (you) el('circle', { cy: 8 + R, r: R + 6, class: 'you-ring' }, sway);
  el('rect', { x: -3.2, y: 5.5, width: 6.4, height: 4, rx: 1, fill: '#d8c58a' }, sway);
  el('circle', { cy: 8 + R, r: R, fill: `url(#ball${color})` }, sway);
  el('circle', { cy: 8 + R, r: R, fill: 'url(#shade)' }, sway);
  const deco = el('g', { 'clip-path': 'url(#ballClip)', fill: 'none', stroke: '#fff', 'stroke-opacity': '.55', 'stroke-width': 2 }, sway);
  const cy = 8 + R;
  if (pattern === 1) { el('line', { x1: -R, y1: cy - 4, x2: R, y2: cy - 4 }, deco); el('line', { x1: -R, y1: cy + 4, x2: R, y2: cy + 4 }, deco); }
  if (pattern === 2) for (const [dx, dy] of [[-5, -4], [4, -5], [0, 1], [-6, 5], [6, 4]]) el('circle', { cx: dx, cy: cy + dy, r: 1.3, fill: '#fff', 'fill-opacity': '.7', stroke: 'none' }, deco);
  if (pattern === 3) el('polyline', { points: `-11,${cy} -7,${cy - 4} -3,${cy} 1,${cy - 4} 5,${cy} 9,${cy - 4} 13,${cy}` }, deco);
  el('text', { y: cy + 3.6, class: 'ball-letter' }, sway).textContent = [...name][0].toLocaleUpperCase('tr');
  if (you) {
    const tag = el('g', { class: 'you-tag', transform: `translate(0 ${cy + R + 12})` }, g);
    el('rect', { x: -15, y: -8, width: 30, height: 15, rx: 7.5 }, tag);
    el('text', { y: 3.2 }, tag).textContent = 'Sen';
  }
  el('title', {}, g).textContent = name;
  return g;
}

// Her topun yeri: katındaki sıraya göre ortadan dışa, yer kalmazsa bir sıra yukarı.
function layout(balls) {
  const byLevel = new Map();
  for (const b of balls) (byLevel.get(b.level) ?? byLevel.set(b.level, []).get(b.level)).push(b);
  const pos = new Map();
  for (const [lvl, list] of byLevel) {
    list.forEach((b, i) => {
      if (lvl === 0) {
        // Henüz ağaca çıkamayanlar karın üstünde, gövdenin iki yanında bekler.
        const side = i % 2 ? 1 : -1;
        const slot = Math.floor(i / 2);
        const x = 200 + side * (98 + (slot % 5) * 22) + (Math.floor(slot / 5) % 2) * 11 * side;
        return pos.set(b.n, { x, y: GROUND - 2 * R - 14 - Math.floor(slot / 5) * 7, ground: true });
      }
      const half = tierHalf(lvl) - 10;
      const perRow = Math.max(1, Math.floor((2 * half) / 25) + 1);
      const row = Math.floor(i / perRow) % 3;
      const k = i % perRow;
      // Her katın başlangıç noktası farklı olsun ki toplar tek sütuna dizilmesin; taşan sona sarar.
      const shift = (rand(lvl * 7) < 0.5 ? -1 : 1) * (0.3 + rand(lvl * 13) * 0.4) * half;
      const off = Math.ceil(k / 2) * (k % 2 ? 1 : -1) * 25 + (row % 2) * 12.5 + shift;
      const x = 200 + ((((off + half) % (2 * half)) + 2 * half) % (2 * half)) - half;
      pos.set(b.n, { x, y: tierY(lvl) - 27 - row * 17 - rand(b.n) * 2 }); // top kendi katının yeşilliğinde asılı
    });
  }
  return pos;
}

export function createScene(svg, { onTap } = {}) {
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  drawTree(svg);
  const layer = el('g', { class: 'balls' }, svg);
  const nodes = new Map(); // n -> { g, x, y }
  let view = { y: 0, h: H };

  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.ball');
    if (g) onTap?.(Number(g.dataset.n), g);
  });

  return {
    update(balls) {
      const pos = layout(balls);
      for (const b of balls) {
        let node = nodes.get(b.n);
        if (!node) {
          const g = drawBall(b.n, b.name, b.you);
          g.dataset.n = b.n;
          layer.appendChild(g);
          node = { g };
          nodes.set(b.n, node);
          g.style.transition = 'none';
        }
        const p = pos.get(b.n);
        node.x = p.x;
        node.y = p.y;
        node.g.classList.toggle('ground', !!p.ground);
        node.g.style.transform = `translate(${p.x}px, ${p.y}px)`;
        node.g.setAttribute('aria-label', `${b.name}, ${b.level ? `${b.level}. kat` : 'henüz ağaçta değil'}`);
        if (node.g.style.transition === 'none') requestAnimationFrame(() => (node.g.style.transition = ''));
      }
      // Kendi topun en üstte çizilsin.
      for (const b of balls) if (b.you) layer.appendChild(nodes.get(b.n).g);
    },
    position(n) {
      return nodes.get(n);
    },
    // Kısa zıplama (bir doğru daha gerekiyor) ya da üzgün sallanma (yanlış).
    hop(n, kind) {
      const hop = nodes.get(n)?.g.querySelector('.hop');
      if (!hop || reduced) return;
      const frames = kind === 'shake'
        ? [{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }]
        : [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }];
      hop.animate(frames, { duration: 650, easing: 'ease-out' });
    },
    // Topun yeni dalına varınca etrafa yıldız tozu saçılır.
    sparkle(n) {
      const node = nodes.get(n);
      if (!node || reduced) return;
      const g = el('g', { transform: `translate(${node.x} ${node.y + 8 + R})`, class: 'sparkle' }, svg);
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14;
        const s = el('path', { d: 'M0 -3 L.9 -.9 L3 0 L.9 .9 L0 3 L-.9 .9 L-3 0 L-.9 -.9Z', fill: i % 2 ? '#ffe07a' : '#fff' }, g);
        const d = 20 + rand(i + n) * 16;
        s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      }
      setTimeout(() => g.remove(), 950);
    },
    // Kamera: görünen pencereyi yumuşakça bir y konumuna kaydırır (0 = tüm ağaç).
    focus(y, h = H, instant = false) {
      const from = { ...view };
      const to = { y: Math.max(0, Math.min(H - h, y)), h };
      view = to;
      if (instant || reduced) return svg.setAttribute('viewBox', `0 ${to.y} ${W} ${to.h}`);
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 900);
        const e = 1 - Math.pow(1 - p, 3);
        svg.setAttribute('viewBox', `0 ${from.y + (to.y - from.y) * e} ${W} ${from.h + (to.h - from.h) * e}`);
        if (p < 1 && view === to) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
  };
}

// Sahnenin içinde yağan kar (hareket azaltma açıksa durur). Sahne sayfadan kalkınca döngü de biter.
export function startSnow(canvas) {
  if (reduced || !canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let flakes = [];
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.round(w / 8) }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8, s: 0.2 + Math.random() * 0.6, p: i }));
  };
  new ResizeObserver(resize).observe(canvas);
  const tick = (t) => {
    if (!canvas.isConnected) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const f of flakes) {
      f.y += f.s;
      f.x += Math.sin(t / 1400 + f.p) * 0.3;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
