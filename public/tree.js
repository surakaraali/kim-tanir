// Yılbaşı ağacı sahnesi (SVG). Toplar sırasına göre renk ve desen alır, katına göre dala asılır.
import { SNOWMAN } from '/snowman.js';

const NS = 'http://www.w3.org/2000/svg';
export const W = 400;
export const H = 600;
const BASE = 512; // 1. katın alt kenarı
const STEP = 41; // katlar arası
const GROUND = 562;
const R = 11; // top yarıçapı
// Gerçek cam süs renkleri: kırmızı, altın, lacivert, gümüş, zümrüt, bakır, şampanya, mürdüm, petrol, bordo.
export const BALL_COLORS = ['#b3262a', '#c9a13b', '#2d4f8a', '#b9bfc7', '#2f7a55', '#b5652f', '#d9c7a0', '#6b3a6c', '#2c6d78', '#7d1f2c'];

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

const FLOOR = GROUND - 32; // duvarın bittiği, parkenin başladığı çizgi

// Bir kat: gerçek bir köknar dalı gibi uçları aşağı sarkan, kenarı tırtıklı bir yeşil katman.
function tierPath(k) {
  const y = tierY(k);
  const half = tierHalf(k);
  const apex = y - STEP * 1.75;
  const side = (dir) => Array.from({ length: 5 }, (_, i) => {
    const t = (i + 1) / 6;
    const out = i % 2 ? -2 : 3 + rand(k * 17 + i + dir) * 3; // iğne öbekleri dışa taşar
    return [200 + dir * (Math.max(5, half * 0.12) + (half - half * 0.12) * t + out), apex + (y - apex) * t];
  });
  const f = (n) => n.toFixed(1);
  const right = side(1);
  const left = side(-1).reverse();
  let d = `M200 ${f(apex - 2)} L${right.map(([x, yy]) => `${f(x)} ${f(yy)}`).join(' L')} L${f(200 + half)} ${f(y + 3)}`;
  // Alt kenar: sağdan sola, her dal ucu aşağı doğru yumuşakça sarkar.
  const tips = Math.max(3, Math.round(half / 16));
  for (let i = 1; i <= tips; i++) {
    const x = 200 + half - (i * 2 * half) / tips;
    const mid = x + half / tips;
    d += ` Q${f(mid + (rand(k * 7 + i) - 0.5) * 3)} ${f(y - 3 - rand(k * 5 + i) * 3)} ${f(x)} ${f(y + 2 + rand(k * 3 + i) * 4)}`;
  }
  return `${d} L${left.map(([x, yy]) => `${f(x)} ${f(yy)}`).join(' L')} Z`;
}

function drawTree(svg) {
  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <radialGradient id="wall" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#eee5d7"/><stop offset="1" stop-color="#cbbca7"/></radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d5639"/><stop offset="1" stop-color="#5a3b27"/></linearGradient>
    <linearGradient id="needles" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f6b49"/><stop offset=".45" stop-color="#2c5137"/><stop offset="1" stop-color="#1b3625"/></linearGradient>
    <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e4a30"/><stop offset="1" stop-color="#4a301e"/></linearGradient>
    <clipPath id="ballClip" clipPathUnits="userSpaceOnUse"><circle cx="0" cy="${8 + R}" r="${R}"/></clipPath>
    ${BALL_COLORS.map((c, i) => `<radialGradient id="ball${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".18" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2c46"/><stop offset="1" stop-color="#3f5578"/></linearGradient>
    <clipPath id="glass" clipPathUnits="userSpaceOnUse"><rect x="36" y="72" width="76" height="104" rx="2"/></clipPath>
    <radialGradient id="shade" cx=".4" cy=".35" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>`;

  // Oda: lambanın aydınlattığı duvar, süpürgelik ve parke.
  el('rect', { x: -200, y: -200, width: W + 400, height: FLOOR + 200, fill: 'url(#wall)' }, svg);
  el('rect', { x: -200, y: FLOOR, width: W + 400, height: H - FLOOR + 200, fill: 'url(#floor)' }, svg);
  el('rect', { x: -200, y: FLOOR - 9, width: W + 400, height: 9, fill: '#f4eee4' }, svg);
  el('line', { x1: -200, y1: FLOOR, x2: W + 200, y2: FLOOR, stroke: '#00000033' }, svg);
  const planks = el('g', { stroke: '#0000002a', 'stroke-width': 1 }, svg);
  [10, 23, 39, 58].forEach((dy, r) => {
    el('line', { x1: -200, y1: FLOOR + dy, x2: W + 200, y2: FLOOR + dy }, planks);
    for (let x = -180 + r * 47; x < W + 200; x += 150) el('line', { x1: x, y1: FLOOR + (r ? [10, 23, 39][r - 1] : 0), x2: x, y2: FLOOR + dy }, planks);
  });
  // Yuvarlak halı ve ağacın üstündeki gölgesi.
  el('ellipse', { cx: 200, cy: GROUND - 2, rx: 178, ry: 18, fill: '#8f3a2e' }, svg);
  el('ellipse', { cx: 200, cy: GROUND - 2, rx: 164, ry: 13, fill: 'none', stroke: '#e3c48c', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, svg);
  el('ellipse', { cx: 200, cy: GROUND - 6, rx: 150, ry: 11, fill: '#00000038' }, svg);
  drawWindow(svg);

  // Gövde ve hasır sepet.
  el('rect', { x: 191, y: BASE - 8, width: 18, height: FLOOR - BASE + 14, fill: 'url(#trunk)' }, svg);
  const basket = el('g', {}, svg);
  el('path', { d: `M168 ${FLOOR + 2} H232 L226 ${GROUND - 4} H174 Z`, fill: '#9a774f' }, basket);
  for (const dy of [7, 14, 21]) el('line', { x1: 168 + dy * 0.2, y1: FLOOR + 2 + dy, x2: 232 - dy * 0.2, y2: FLOOR + 2 + dy, stroke: '#6f5235', 'stroke-width': 1.2 }, basket);
  el('rect', { x: 165, y: FLOOR - 2, width: 70, height: 6, rx: 2, fill: '#b08c61' }, basket);
  drawGift(svg, 112, GROUND - 30, 38, 26, '#c59d6e', '#9c2b2a');
  drawGift(svg, 240, GROUND - 22, 28, 18, '#2e5a3f', '#eadfca');
  drawGift(svg, 266, GROUND - 34, 22, 30, '#ebe3d4', '#b03a2e');

  // Katlar alttan üste: her kat altındakine gölge düşürür, üstteki kat alttakinin tepesini örter.
  for (let k = 1; k <= 10; k++) {
    const y = tierY(k);
    const half = tierHalf(k);
    const tier = el('g', { class: 'tier', 'data-k': k }, svg);
    el('path', { d: tierPath(k), fill: '#0d1f14', opacity: '.28', transform: 'translate(1 4)' }, tier);
    el('path', { d: tierPath(k), fill: 'url(#needles)', stroke: '#24452f', 'stroke-width': 1, 'stroke-linejoin': 'round' }, tier);
    // İğneler: alt yarıda dışa ve aşağı bakan kısa çizgiler.
    const needles = el('g', { 'stroke-width': 0.9, 'stroke-linecap': 'round' }, tier);
    const count = Math.round(half / 3);
    for (let i = 0; i < count; i++) {
      const t = rand(k * 101 + i);
      const x = 200 + (t * 2 - 1) * half * (0.35 + rand(k * 53 + i) * 0.55);
      const yy = y - 4 - rand(k * 29 + i) * STEP * 0.8 * (1 - Math.abs(x - 200) / half);
      const dir = x < 200 ? -1 : 1;
      el('line', { x1: x.toFixed(1), y1: yy.toFixed(1), x2: (x + dir * 3).toFixed(1), y2: (yy + 4).toFixed(1), stroke: i % 3 ? '#4b7a55' : '#162d1e', opacity: '.7' }, needles);
    }
    el('text', { x: 200 + half + 10, y: y + 4, class: 'tier-num' }, tier).textContent = k;
  }

  // Işık zinciri: her katta sarkan bir tel ve üstünde küçük, sabit ampuller.
  const lights = el('g', { class: 'lights' }, svg);
  for (let k = 1; k <= 10; k++) {
    const half = tierHalf(k) * 0.58; // telin uçları katın o yükseklikteki genişliğinde kalsın
    const y0 = tierY(k) - 26;
    const sag = 7;
    el('path', { d: `M${200 - half} ${y0} Q200 ${y0 + sag * 2} ${200 + half} ${y0}`, fill: 'none', stroke: '#1c2a1f', 'stroke-width': 0.7 }, lights);
    const count = Math.max(2, Math.round(half / 22));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      const x = 200 - half + 2 * half * t;
      const y = y0 + 2 * t * (1 - t) * sag * 2;
      el('circle', { cx: x.toFixed(1), cy: (y + 1.5).toFixed(1), r: 1.9, fill: '#ffdc93' }, lights);
      el('circle', { cx: (x - 0.5).toFixed(1), cy: (y + 1).toFixed(1), r: 0.7, fill: '#fffaf0' }, lights);
    }
  }

  // Yıldız: tepede, mat altın.
  const star = el('g', { class: 'star', transform: `translate(200 ${tierY(10) - STEP * 1.75 - 6})` }, svg);
  const pts = Array.from({ length: 10 }, (_, j) => {
    const a = (Math.PI / 5) * j - Math.PI / 2;
    const r = j % 2 ? 6.5 : 14;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  el('polygon', { points: pts, fill: '#d6a944', stroke: '#9a7426', 'stroke-width': 1, 'stroke-linejoin': 'round' }, star);
}

// Duvardaki pencere: dışarıda kar yağar, Kartopu içeri bakar (içeride erirdi).
function drawWindow(svg) {
  const win = el('g', { class: 'window' }, svg);
  el('rect', { x: 28, y: 64, width: 92, height: 120, rx: 4, fill: '#e9dfcf', stroke: '#b9a88f', 'stroke-width': 1 }, win);
  const glass = el('g', { 'clip-path': 'url(#glass)' }, win);
  el('rect', { x: 36, y: 72, width: 76, height: 104, fill: 'url(#nightSky)' }, glass);
  for (let i = 0; i < 6; i++) el('circle', { cx: 42 + rand(i + 40) * 64, cy: 78 + rand(i + 60) * 34, r: 0.8, fill: '#fff', opacity: 0.7 }, glass);
  el('path', { d: 'M36 160 Q60 146 84 154 T112 150 V176 H36 Z', fill: '#e8eef5' }, glass);
  el('svg', { x: 70, y: 118, width: 40, height: 54, viewBox: '0 0 120 162', class: 'sm', 'data-mood': 'happy', 'aria-hidden': 'true' }, glass).innerHTML = SNOWMAN;
  const flakes = el('g', { class: 'flakes' }, glass);
  for (let i = 0; i < 16; i++) {
    el('circle', { cx: 38 + rand(i + 3) * 72, cy: 60, r: 0.9 + rand(i + 9) * 1.1, fill: '#fff', style: `--d:${(-rand(i + 21) * 7).toFixed(2)}s;--t:${(5 + rand(i + 31) * 3).toFixed(2)}s` }, flakes);
  }
  // Kasa ve kayıtlar camın üstünde.
  el('path', { d: 'M74 72 V176 M36 124 H112', stroke: '#e9dfcf', 'stroke-width': 4 }, win);
  el('rect', { x: 36, y: 72, width: 76, height: 104, fill: 'none', stroke: '#cdbfa8', 'stroke-width': 1.5 }, win);
  el('rect', { x: 22, y: 182, width: 104, height: 7, rx: 2, fill: '#f1e9dc', stroke: '#c8b89f', 'stroke-width': 1 }, win);
}

function drawGift(svg, x, y, w, h, box, ribbon) {
  const g = el('g', { class: 'gift' }, svg);
  el('rect', { x, y, width: w, height: h, rx: 1.5, fill: box }, g);
  el('rect', { x, y, width: w, height: h, rx: 1.5, fill: '#000', opacity: '.12', transform: `translate(${w * 0.6} 0) scale(.4 1)`, 'transform-origin': `${x} ${y}` }, g);
  el('rect', { x: x + w / 2 - 2, y, width: 4, height: h, fill: ribbon }, g);
  el('rect', { x: x - 2, y: y - 4, width: w + 4, height: 6, rx: 1, fill: box }, g);
  el('rect', { x: x - 2, y: y - 4, width: w + 4, height: 6, rx: 1, fill: '#fff', opacity: '.12' }, g);
  el('rect', { x: x + w / 2 - 2, y: y - 4, width: 4, height: 6, fill: ribbon }, g);
  el('path', { d: `M${x + w / 2} ${y - 4} q-7 -8 -9 -2 q3 4 9 2 q7 -8 9 -2 q-3 4 -9 2`, fill: 'none', stroke: ribbon, 'stroke-width': 1.6 }, g);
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
  const deco = el('g', { 'clip-path': 'url(#ballClip)', fill: 'none', stroke: '#fff', 'stroke-opacity': '.4', 'stroke-width': 2 }, sway);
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
