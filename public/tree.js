import { L } from '/i18n.js';
// Yılbaşı ağacı sahnesi (SVG): karlı bir gecede, köyün kenarında bir çam.
// Toplar sırasına göre renk ve desen alır, katına göre dala asılır. Oynayanın topu ağacın yanında süzülür,
// oyun bitince çocuklar merdivenle gelip onu ulaştığı kata asar.
const NS = 'http://www.w3.org/2000/svg';
export const W = 400;
export const H = 600;
const BASE = 512; // 1. katın alt kenarı
const STEP = 41; // katlar arası
const GROUND = 562;
const FEET = 580; // çocukların bastığı kar
const R = 11; // top yarıçapı
// Gerçek cam süs renkleri: kırmızı, altın, lacivert, gümüş, zümrüt, bakır, şampanya, mürdüm, petrol, bordo.
export const BALL_COLORS = ['#b3262a', '#c9a13b', '#2d4f8a', '#b9bfc7', '#2f7a55', '#b5652f', '#d9c7a0', '#6b3a6c', '#2c6d78', '#7d1f2c'];
const BULBS = ['#ff6b5e', '#ffd166', '#7cc7ff', '#9be29f', '#ffa3d1'];
const LOVE_BULBS = ['#ff4d6d', '#ffa3d1', '#ff6b5e', '#ffc9de']; // sevgili ağacı
const HEART = 'M0 14C-6 8-16 3-16-6c0-10 12-12 16-3 4-9 16-7 16 3C16 3 6 8 0 14z';

const tierY = (k) => BASE - (k - 1) * STEP;
const tierHalf = (k) => 178 - (k - 1) * 16.6;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const move = (node, frames, duration, easing = 'ease-in-out') => node.animate(frames, { duration, easing, fill: 'forwards' }).finished;
const at = (x, y) => ({ transform: `translate(${x}px, ${y}px)` });

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent?.appendChild(node);
  return node;
}

// Sabit sözde rastgele sayı: yıldızlar ve ışıklar her açılışta aynı yerde dursun.
const rand = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

// Bir kat: uçları aşağı sarkan, kenarı tırtıklı bir köknar dalı.
function tierPath(k) {
  const y = tierY(k);
  const half = tierHalf(k);
  const apex = y - STEP * 1.75;
  const side = (dir) => Array.from({ length: 5 }, (_, i) => {
    const t = (i + 1) / 6;
    const out = i % 2 ? -2 : 3 + rand(k * 17 + i + dir) * 3;
    return [200 + dir * (Math.max(5, half * 0.12) + (half - half * 0.12) * t + out), apex + (y - apex) * t];
  });
  const f = (n) => n.toFixed(1);
  const right = side(1);
  const left = side(-1).reverse();
  let d = `M200 ${f(apex - 2)} L${right.map(([x, yy]) => `${f(x)} ${f(yy)}`).join(' L')} L${f(200 + half)} ${f(y + 3)}`;
  const tips = Math.max(3, Math.round(half / 16));
  for (let i = 1; i <= tips; i++) {
    const x = 200 + half - (i * 2 * half) / tips;
    const mid = x + half / tips;
    d += ` Q${f(mid + (rand(k * 7 + i) - 0.5) * 3)} ${f(y - 3 - rand(k * 5 + i) * 3)} ${f(x)} ${f(y + 2 + rand(k * 3 + i) * 4)}`;
  }
  return `${d} L${left.map(([x, yy]) => `${f(x)} ${f(yy)}`).join(' L')} Z`;
}

function drawSky(svg) {
  el('rect', { x: -1200, y: -300, width: W + 2400, height: H + 500, fill: 'url(#sky)' }, svg);
  // Ay ve hafif ışığı.
  el('circle', { cx: 318, cy: 78, r: 46, fill: 'url(#moonGlow)' }, svg);
  el('circle', { cx: 318, cy: 78, r: 20, fill: '#fbf3dc' }, svg);
  for (const [x, y, r] of [[311, 72, 3.4], [324, 86, 2.4], [326, 70, 1.6]]) el('circle', { cx: x, cy: y, r, fill: '#e9dfc2' }, svg);
  const stars = el('g', { class: 'stars' }, svg);
  for (let i = 0; i < 38; i++) {
    const x = rand(i + 200) * W;
    const y = rand(i + 300) * 300;
    if (Math.hypot(x - 318, y - 78) < 40) continue;
    el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.5 + rand(i + 400) * 1.1).toFixed(2), fill: '#fff', style: `--d:${(-rand(i) * 4).toFixed(2)}s` }, stars);
  }
  el('path', { class: 'shooting', d: 'M250 34 l-46 22', stroke: 'url(#trail)', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, svg);
}

// Uzakta karlı tepeler, çam siluetleri ve pencereleri yanan küçük evler.
function drawVillage(svg) {
  el('path', { d: 'M-1200 400 Q-600 380 -200 420 Q-40 360 80 392 T300 380 T600 396 Q1000 380 1600 410 V700 H-1200 Z', fill: '#7f93b4' }, svg);
  const pines = el('g', { fill: '#3f5574' }, svg);
  for (let i = 0; i < 14; i++) {
    const x = -10 + i * 31 + rand(i + 90) * 12;
    const h = 18 + rand(i + 70) * 16;
    const base = 404 - Math.sin(i) * 6;
    el('path', { d: `M${x} ${base} l${h * 0.32} ${-h} l${h * 0.32} ${h} Z` }, pines);
  }
  el('path', { d: 'M-1200 440 Q-600 420 -200 448 Q-20 410 120 436 T380 428 T600 440 Q1000 430 1600 446 V700 H-1200 Z', fill: '#b9c8dd' }, svg);
  for (const [x, y, roof, wall] of [[14, 420, '#8e3b33', '#d9c2a3'], [352, 414, '#3f5f7f', '#e3cfae'], [58, 432, '#6c4a3a', '#cdb48f']]) {
    const g = el('g', { class: 'house' }, svg);
    el('rect', { x, y, width: 30, height: 22, fill: wall }, g);
    el('path', { d: `M${x - 4} ${y + 1} L${x + 15} ${y - 14} L${x + 34} ${y + 1} Z`, fill: roof }, g);
    el('path', { d: `M${x - 4} ${y + 1} L${x + 15} ${y - 14} L${x + 34} ${y + 1} L${x + 30} ${y + 1} L${x + 15} ${y - 10} L${x} ${y + 1} Z`, fill: '#f4f8fc' }, g);
    el('rect', { x: x + 22, y: y - 12, width: 5, height: 9, fill: roof }, g);
    el('rect', { x: x + 21, y: y - 13, width: 7, height: 2.5, rx: 1, fill: '#f4f8fc' }, g);
    el('rect', { x: x + 5, y: y + 8, width: 7, height: 7, fill: '#ffd480', class: 'lit' }, g);
    el('rect', { x: x + 18, y: y + 8, width: 7, height: 7, fill: '#ffc861', class: 'lit' }, g);
    const smoke = el('g', { class: 'smoke' }, g);
    for (let i = 0; i < 3; i++) el('circle', { cx: x + 24.5, cy: y - 15, r: 3 + i, fill: '#dfe6f0', style: `--d:${(-i * 1.3).toFixed(1)}s` }, smoke);
  }
}

function drawGround(svg) {
  el('path', { d: `M-1200 528 Q-500 516 -200 532 Q40 512 200 530 T600 526 Q1000 520 1600 530 V800 H-1200 Z`, fill: 'url(#snowGround)' }, svg);
  el('ellipse', { cx: 200, cy: GROUND - 4, rx: 120, ry: 12, fill: '#a9bad3', opacity: '.45' }, svg); // ağacın kardaki gölgesi
  // Kardaki parıltılar.
  const glints = el('g', { class: 'glints' }, svg);
  for (let i = 0; i < 16; i++) el('circle', { cx: (rand(i + 500) * W).toFixed(1), cy: (540 + rand(i + 600) * 52).toFixed(1), r: 0.9, fill: '#fff', style: `--d:${(-rand(i + 7) * 3).toFixed(2)}s` }, glints);
}

function drawTree(svg, hearts) {
  const bulbs = hearts ? LOVE_BULBS : BULBS;
  const glow = hearts ? '#ff9db5' : '#ffe9a8';
  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="#0d1730"/><stop offset=".55" stop-color="#233a63"/><stop offset="1" stop-color="#5d76a3"/></linearGradient>
    <radialGradient id="moonGlow"><stop offset=".4" stop-color="#fff6da" stop-opacity=".35"/><stop offset="1" stop-color="#fff6da" stop-opacity="0"/></radialGradient>
    <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <linearGradient id="snowGround" gradientUnits="userSpaceOnUse" x1="0" y1="512" x2="0" y2="${H}"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e4ebf4"/><stop offset="1" stop-color="#f4f7fb"/></linearGradient>
    <linearGradient id="needles" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f6b49"/><stop offset=".45" stop-color="#2c5137"/><stop offset="1" stop-color="#1b3625"/></linearGradient>
    <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e4a30"/><stop offset="1" stop-color="#4a301e"/></linearGradient>
    <radialGradient id="bulbGlow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="starGlow"><stop offset="0" stop-color="${glow}" stop-opacity=".8"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
    <clipPath id="ballClip" clipPathUnits="userSpaceOnUse"><circle cx="0" cy="${8 + R}" r="${R}"/></clipPath>
    ${BALL_COLORS.map((c, i) => `<radialGradient id="ball${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".18" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
    <radialGradient id="shade" cx=".4" cy=".35" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>`;

  drawSky(svg);
  drawVillage(svg);
  drawGround(svg);

  // Gövde karın içinden çıkar, dibinde küçük bir kar yığını.
  el('rect', { x: 191, y: BASE - 8, width: 18, height: GROUND - BASE, fill: 'url(#trunk)' }, svg);
  el('ellipse', { cx: 200, cy: GROUND - 6, rx: 34, ry: 8, fill: '#f6f9fc' }, svg);

  // Katlar alttan üste; her katın üstünde kar öbekleri.
  for (let k = 1; k <= 10; k++) {
    const y = tierY(k);
    const half = tierHalf(k);
    const tier = el('g', { class: 'tier', 'data-k': k }, svg);
    el('path', { d: tierPath(k), fill: '#0d1f14', opacity: '.3', transform: 'translate(1 4)' }, tier);
    el('path', { d: tierPath(k), fill: 'url(#needles)', stroke: '#24452f', 'stroke-width': 1, 'stroke-linejoin': 'round' }, tier);
    const needles = el('g', { 'stroke-width': 0.9, 'stroke-linecap': 'round' }, tier);
    for (let i = 0; i < Math.round(half / 3); i++) {
      const x = 200 + (rand(k * 101 + i) * 2 - 1) * half * (0.35 + rand(k * 53 + i) * 0.55);
      const yy = y - 4 - rand(k * 29 + i) * STEP * 0.8 * (1 - Math.abs(x - 200) / half);
      const dir = x < 200 ? -1 : 1;
      el('line', { x1: x.toFixed(1), y1: yy.toFixed(1), x2: (x + dir * 3).toFixed(1), y2: (yy + 4).toFixed(1), stroke: i % 3 ? '#4b7a55' : '#162d1e', opacity: '.7' }, needles);
    }
    const snow = el('g', {}, tier);
    const tips = Math.max(3, Math.round(half / 16));
    for (let i = 0; i < tips; i++) {
      const x = 200 + half - ((i + 0.5) * 2 * half) / tips;
      const w = (half / tips) * (0.7 + rand(k * 11 + i) * 0.25);
      const yy = y - 4 - (1 - Math.abs(x - 200) / half) * 3;
      // Dal ucunda yumuşak, kubbe gibi bir kar öbeği ve altında gölgesi.
      const r = 3.2 + rand(k * 23 + i) * 1.6;
      const lump = `M${(x - w * 0.62).toFixed(1)} ${(yy + 1.5).toFixed(1)} Q${(x - w * 0.5).toFixed(1)} ${(yy - r).toFixed(1)} ${x.toFixed(1)} ${(yy - r - 0.6).toFixed(1)} Q${(x + w * 0.5).toFixed(1)} ${(yy - r).toFixed(1)} ${(x + w * 0.62).toFixed(1)} ${(yy + 1.5).toFixed(1)} Q${x.toFixed(1)} ${(yy + 3.2).toFixed(1)} ${(x - w * 0.62).toFixed(1)} ${(yy + 1.5).toFixed(1)}Z`;
      el('path', { d: lump, fill: '#a9bcd2', transform: 'translate(0 1.4)' }, snow);
      el('path', { d: lump, fill: '#f6f9fc' }, snow);
    }
    for (let i = 0; i < Math.round(half / 40); i++) {
      const x = 200 + (rand(k * 61 + i) * 2 - 1) * half * 0.5;
      const yy = y - 18 - rand(k * 37 + i) * 8;
      const w = 3 + rand(i + k) * 3;
      el('path', { d: `M${(x - w).toFixed(1)} ${yy.toFixed(1)} Q${x.toFixed(1)} ${(yy - 3.4).toFixed(1)} ${(x + w).toFixed(1)} ${yy.toFixed(1)} Z`, fill: '#eef3f9' }, snow);
    }
    el('text', { x: 200 + half + 10, y: y + 4, class: 'tier-num' }, tier).textContent = k;
  }

  // Renkli ışık zinciri: sırayla yanıp söner.
  const lights = el('g', { class: 'lights' }, svg);
  let bulb = 0;
  for (let k = 1; k <= 10; k++) {
    const half = tierHalf(k) * 0.58;
    const y0 = tierY(k) - 26;
    el('path', { d: `M${200 - half} ${y0} Q200 ${y0 + 14} ${200 + half} ${y0}`, fill: 'none', stroke: '#1c2a1f', 'stroke-width': 0.7 }, lights);
    const count = Math.max(2, Math.round(half / 18));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      const x = 200 - half + 2 * half * t;
      const y = y0 + 2 * t * (1 - t) * 14 + 1.5;
      const g = el('g', { class: 'bulb', style: `--d:${(-(bulb % 6) * 0.4).toFixed(1)}s` }, lights);
      el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 6, fill: 'url(#bulbGlow)', opacity: '.35' }, g);
      el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.2, fill: bulbs[bulb % bulbs.length] }, g);
      bulb++;
    }
  }

  // Yıldız: ışıltılı, yavaşça döner. Sevgili ağacında yerine dönmeyen bir kalp durur.
  const star = el('g', { class: 'star', transform: `translate(200 ${tierY(10) - STEP * 1.75 - 6})` }, svg);
  el('circle', { r: 30, fill: 'url(#starGlow)', class: 'star-glow' }, star);
  const pts = Array.from({ length: 10 }, (_, j) => {
    const a = (Math.PI / 5) * j - Math.PI / 2;
    const r = j % 2 ? 6.5 : 14;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  if (hearts) el('path', { d: HEART, fill: '#e8415f', stroke: '#9c2340', 'stroke-width': 1, 'stroke-linejoin': 'round' }, star);
  else el('polygon', { points: pts, fill: '#f2c14e', stroke: '#b98a27', 'stroke-width': 1, 'stroke-linejoin': 'round', class: 'star-body' }, star);

  drawGift(svg, 112, GROUND - 22, 38, 26, '#c59d6e', '#9c2b2a');
  drawGift(svg, 240, GROUND - 16, 28, 18, '#2e5a3f', '#eadfca');
  drawGift(svg, 266, GROUND - 28, 22, 30, '#ebe3d4', '#b03a2e');
}

function drawGift(svg, x, y, w, h, box, ribbon) {
  const g = el('g', { class: 'gift' }, svg);
  el('rect', { x, y, width: w, height: h, rx: 1.5, fill: box }, g);
  el('rect', { x, y, width: w, height: h, rx: 1.5, fill: '#000', opacity: '.12', transform: `translate(${w * 0.6} 0) scale(.4 1)`, 'transform-origin': `${x} ${y}` }, g);
  el('rect', { x: x + w / 2 - 2, y, width: 4, height: h, fill: ribbon }, g);
  el('rect', { x: x - 2, y: y - 4, width: w + 4, height: 6, rx: 1, fill: box }, g);
  el('rect', { x: x - 2, y: y - 5, width: w + 4, height: 3, rx: 1.5, fill: '#f6f9fc' }, g);
  el('rect', { x: x + w / 2 - 2, y: y - 4, width: 4, height: 6, fill: ribbon }, g);
  el('path', { d: `M${x + w / 2} ${y - 4} q-7 -8 -9 -2 q3 4 9 2 q7 -8 9 -2 q-3 4 -9 2`, fill: 'none', stroke: ribbon, 'stroke-width': 1.6 }, g);
  el('ellipse', { cx: x + w / 2, cy: y + h, rx: w * 0.7, ry: 3, fill: '#f6f9fc' }, g);
}

function drawBall(n, name, you, hearts) {
  const color = n % BALL_COLORS.length;
  const pattern = hearts ? 4 : Math.floor(n / BALL_COLORS.length + n) % 4;
  const g = el('g', { class: `ball${you ? ' you' : ''}`, tabindex: 0, role: 'img' });
  const hop = el('g', { class: 'hop' }, g);
  const sway = el('g', { class: 'sway', style: `--d:${(rand(n + 5) * -3).toFixed(2)}s` }, hop);
  el('circle', { cy: 8 + R, r: R + 9, fill: 'url(#bulbGlow)', class: 'float-glow' }, sway);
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
  if (pattern === 4) el('path', { d: `M0 ${cy + 9}c-4-4-10-7-10-12 0-6 7-7 10-2 3-5 10-4 10 2 0 5-6 8-10 12z`, fill: '#fff', 'fill-opacity': '.45', stroke: 'none' }, deco);
  el('text', { y: cy + 3.6, class: 'ball-letter' }, sway).textContent = [...name][0].toLocaleUpperCase('tr');
  if (you) {
    const tag = el('g', { class: 'you-tag', transform: `translate(0 ${cy + R + 12})` }, g);
    el('rect', { x: -15, y: -8, width: 30, height: 15, rx: 7.5 }, tag);
    el('text', { y: 3.2 }, tag).textContent = L('Sen', 'You');
  }
  el('title', {}, g).textContent = name;
  return g;
}

// Bir çocuk: ayakları (0,0) noktasında. Sol eli havada, top bu elde (-10,-40) taşınır.
function drawKid(coat, hat, skin, hair, braids) {
  const g = el('g', { class: 'kid' });
  const body = el('g', { class: 'kid-body' }, g);
  el('ellipse', { cx: 0, cy: 0, rx: 10, ry: 2.5, fill: '#9fb2cc', opacity: '.5' }, body);
  for (const x of [-6, 1]) el('rect', { x, y: -12, width: 5, height: 12, rx: 2, fill: '#3b3550' }, body);
  for (const x of [-3.5, 3.5]) el('ellipse', { cx: x, cy: -1, rx: 4, ry: 2.2, fill: '#5a3a28' }, body);
  el('path', { d: 'M-9 -12 Q-11 -27 0 -28 Q11 -27 9 -12 Z', fill: coat }, body);
  el('path', { d: 'M0 -26 V-13', stroke: '#00000022', 'stroke-width': 1 }, body);
  el('path', { d: 'M7 -24 Q13 -30 12 -37', fill: 'none', stroke: coat, 'stroke-width': 4, 'stroke-linecap': 'round', class: 'arm-wave' }, body);
  el('circle', { cx: 12, cy: -38, r: 2.2, fill: skin, class: 'arm-wave' }, body);
  el('path', { d: 'M-7 -24 Q-12 -31 -10 -38', fill: 'none', stroke: coat, 'stroke-width': 4, 'stroke-linecap': 'round' }, body);
  el('circle', { cx: -10, cy: -39, r: 2.2, fill: skin }, body);
  el('rect', { x: -7, y: -29, width: 14, height: 3.5, rx: 1.5, fill: hat }, body);
  if (braids) for (const x of [-7.5, 7.5]) el('ellipse', { cx: x, cy: -30, rx: 2.2, ry: 4.5, fill: hair }, body);
  el('circle', { cx: 0, cy: -35, r: 7, fill: skin }, body);
  for (const x of [-2.5, 2.5]) el('circle', { cx: x, cy: -35.5, r: 0.9, fill: '#2b2320' }, body);
  for (const x of [-4.2, 4.2]) el('circle', { cx: x, cy: -33, r: 1.4, fill: '#f2a0a0', opacity: '.6' }, body);
  el('path', { d: 'M-2.2 -32.5 Q0 -30.6 2.2 -32.5', fill: 'none', stroke: '#2b2320', 'stroke-width': 0.9, 'stroke-linecap': 'round' }, body);
  el('path', { d: 'M-7.5 -36 Q-7 -44.5 0 -44.5 Q7 -44.5 7.5 -36 Z', fill: hat }, body);
  el('rect', { x: -8, y: -38, width: 16, height: 3, rx: 1.5, fill: '#f4efe6' }, body);
  el('circle', { cx: 0, cy: -45.5, r: 2.4, fill: '#f4efe6' }, body);
  return g;
}

// Sevgili ağacında topu asan çiftten biri: çocuklardan uzun, ayakları (0,0) noktasında.
// side: el ele tutuşan kolun yönü. lift: öbür eli havada, topu (-10,-56) noktasında taşır.
function drawPartner(coat, hat, skin, hair, long, side, lift) {
  const g = el('g', { class: 'kid partner', style: `--lean:${side * 4}deg` });
  const body = el('g', { class: 'kid-body' }, g);
  const limb = (d) => el('path', { d, fill: 'none', stroke: coat, 'stroke-width': 4, 'stroke-linecap': 'round' }, body);
  el('ellipse', { cx: 0, cy: 0, rx: 10, ry: 2.5, fill: '#9fb2cc', opacity: '.5' }, body);
  if (long) el('path', { d: 'M-6.5 -54 Q-9 -42 -6 -36 L6 -36 Q9 -42 6.5 -54 Z', fill: hair }, body);
  for (const x of [-5.5, 1]) el('rect', { x, y: -20, width: 4.5, height: 20, rx: 2, fill: '#2f3348' }, body);
  for (const x of [-3.5, 3.5]) el('ellipse', { cx: x, cy: -1, rx: 4, ry: 2.2, fill: '#4a3024' }, body);
  el('path', { d: 'M-8.5 -17 Q-9 -38 -5 -45 L5 -45 Q9 -38 8.5 -17 Z', fill: coat }, body);
  el('path', { d: 'M0 -43 V-18', stroke: '#00000022', 'stroke-width': 1 }, body);
  limb(`M${6 * side} -42 Q${11 * side} -36 ${13 * side} -29`);
  el('circle', { cx: 13 * side, cy: -28, r: 2.2, fill: skin }, body);
  limb(lift ? 'M-6 -42 Q-12 -48 -10 -54' : `M${-6 * side} -42 Q${-10 * side} -35 ${-8 * side} -27`);
  el('circle', { cx: lift ? -10 : -8 * side, cy: lift ? -55 : -26, r: 2.2, fill: skin }, body);
  el('circle', { cx: 0, cy: -51, r: 6, fill: skin }, body);
  el('rect', { x: -6, y: -46.5, width: 12, height: 3.5, rx: 1.5, fill: hat }, body);
  for (const x of [-2.2, 2.2]) el('circle', { cx: x, cy: -51.5, r: 0.8, fill: '#2b2320' }, body);
  for (const x of [-3.7, 3.7]) el('circle', { cx: x, cy: -49.3, r: 1.2, fill: '#f2a0a0', opacity: '.6' }, body);
  el('path', { d: 'M-1.9 -48.9 Q0 -47.3 1.9 -48.9', fill: 'none', stroke: '#2b2320', 'stroke-width': 0.8, 'stroke-linecap': 'round' }, body);
  el('path', { d: 'M-6.5 -52.5 Q-6 -60 0 -60 Q6 -60 6.5 -52.5 Z', fill: hat }, body);
  el('rect', { x: -7, y: -54, width: 14, height: 2.6, rx: 1.3, fill: '#f4efe6' }, body);
  return g;
}

function drawLadder(x, top) {
  const g = el('g', { class: 'ladder' });
  for (const dx of [-7, 7]) el('line', { x1: x + dx, y1: top, x2: x + dx, y2: FEET, stroke: '#8a5a34', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
  for (let y = FEET - 6; y > top + 2; y -= 9) el('line', { x1: x - 7, y1: y, x2: x + 7, y2: y, stroke: '#b07a43', 'stroke-width': 1.8 }, g);
  g.style.transformOrigin = `${x}px ${FEET}px`;
  return g;
}

// Her topun yeri: katındaki sıraya göre ortadan dışa, yer kalmazsa bir sıra yukarı.
// Oynayanın bitmemiş topu (ya da float işaretli top) ağacın solunda, ulaştığı katın hizasında süzülür.
function layout(balls) {
  const byLevel = new Map();
  const pos = new Map();
  for (const b of balls) {
    if (b.float ?? (b.you && !b.done)) {
      const k = Math.max(1, b.level);
      pos.set(b.n, { x: Math.max(20, 200 - tierHalf(k) - 18), y: b.level ? tierY(k) - 30 : BASE - 6, float: true });
      continue;
    }
    (byLevel.get(b.level) ?? byLevel.set(b.level, []).get(b.level)).push(b);
  }
  for (const [lvl, list] of byLevel) {
    list.forEach((b, i) => {
      if (lvl === 0) {
        // Henüz ağaca çıkamayanlar karın üstünde, gövdenin iki yanında bekler.
        const side = i % 2 ? 1 : -1;
        const slot = Math.floor(i / 2);
        const x = 200 + side * (98 + (slot % 5) * 22) + (Math.floor(slot / 5) % 2) * 11 * side;
        return pos.set(b.n, { x, y: GROUND - 2 * R - 12 - Math.floor(slot / 5) * 7, ground: true });
      }
      const half = tierHalf(lvl) - 10;
      const perRow = Math.max(1, Math.floor((2 * half) / 25) + 1);
      const row = Math.floor(i / perRow) % 3;
      const k = i % perRow;
      const shift = (rand(lvl * 7) < 0.5 ? -1 : 1) * (0.3 + rand(lvl * 13) * 0.4) * half;
      const off = Math.ceil(k / 2) * (k % 2 ? 1 : -1) * 25 + (row % 2) * 12.5 + shift;
      const x = 200 + ((((off + half) % (2 * half)) + 2 * half) % (2 * half)) - half;
      pos.set(b.n, { x, y: tierY(lvl) - 27 - row * 17 - rand(b.n) * 2 });
    });
  }
  return pos;
}

export function createScene(svg, { onTap, hearts } = {}) {
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  drawTree(svg, hearts);
  const layer = el('g', { class: 'balls' }, svg);
  const actors = el('g', { class: 'actors' }, svg);
  const flakes = el('g', { class: 'snowfall', 'aria-hidden': 'true' }, svg);
  for (let i = 0; i < 46; i++) {
    const near = i % 3 === 0; // önde yağan iri taneler daha hızlı
    el('circle', {
      cx: (rand(i + 700) * (W + 40) - 20).toFixed(1), cy: -20, r: (near ? 1.8 + rand(i) * 1.2 : 0.8 + rand(i + 1) * 0.9).toFixed(2), fill: '#fff', opacity: near ? '.95' : '.7',
      style: `--t:${(near ? 6 + rand(i + 2) * 3 : 10 + rand(i + 3) * 6).toFixed(1)}s;--d:${(-rand(i + 4) * 16).toFixed(1)}s;--x:${((rand(i + 5) - 0.5) * 60).toFixed(0)}px`,
    }, flakes);
  }
  // Sevgili ağacında karın arasından küçük kalpler yükselir.
  if (hearts) for (let i = 0; i < 12; i++) {
    el('path', {
      d: HEART, fill: LOVE_BULBS[i % LOVE_BULBS.length], class: 'rise', transform: 'translate(0 -40)',
      style: `--x:${(20 + rand(i + 800) * (W - 40)).toFixed(0)}px;--k:${(0.22 + rand(i + 810) * 0.22).toFixed(2)};--t:${(9 + rand(i + 820) * 6).toFixed(1)}s;--d:${(-rand(i + 830) * 15).toFixed(1)}s`,
    }, flakes);
  }
  const nodes = new Map(); // n -> { g, x, y }
  let view = { y: 0, h: H };

  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.ball');
    if (g) onTap?.(Number(g.dataset.n), g);
  });

  const scene = {
    update(balls) {
      const pos = layout(balls);
      for (const b of balls) {
        let node = nodes.get(b.n);
        if (!node) {
          const g = drawBall(b.n, b.name, b.you, hearts);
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
        node.g.classList.toggle('float', !!p.float);
        node.g.style.transform = `translate(${p.x}px, ${p.y}px)`;
        node.g.setAttribute('aria-label', `${b.name}, ${b.level ? L(`${b.level}. kat`, `level ${b.level}`) : L('henüz ağaçta değil', 'not on the tree yet')}`);
        if (node.g.style.transition === 'none') requestAnimationFrame(() => (node.g.style.transition = ''));
      }
      for (const b of balls) if (b.you) layer.appendChild(nodes.get(b.n).g);
    },
    position(n) {
      return nodes.get(n);
    },
    hop(n, kind) {
      const hop = nodes.get(n)?.g.querySelector('.hop');
      if (!hop || reduced) return;
      const frames = kind === 'shake'
        ? [{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }]
        : [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }];
      hop.animate(frames, { duration: 650, easing: 'ease-out' });
    },
    sparkle(n) {
      const node = nodes.get(n);
      if (!node || reduced) return;
      const g = el('g', { transform: `translate(${node.x} ${node.y + 8 + R})` }, actors);
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        const s = el('path', { d: hearts ? 'M0 3C-1 2-4 .5-4-1.5c0-2.4 3-2.8 4-.6 1-2.2 4-1.8 4 .6C4 .5 1 2 0 3z' : 'M0 -3 L.9 -.9 L3 0 L.9 .9 L0 3 L-.9 .9 L-3 0 L-.9 -.9Z', fill: i % 2 ? (hearts ? '#ff6f8f' : '#ffe07a') : '#fff' }, g);
        const d = 22 + rand(i + n) * 18;
        s.animate([{ transform: 'translate(0,0) scale(1.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 950, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      }
      setTimeout(() => g.remove(), 1000);
    },
    // Gökyüzünde havai fişek, sevgili ağacında kalp şeklinde açılır.
    fireworks(count = 3) {
      if (reduced) return;
      for (let f = 0; f < count; f++) {
        setTimeout(() => {
          const cx = 60 + rand(f * 3 + Date.now() % 97) * 280;
          const cy = 50 + rand(f * 5 + 11) * 150;
          const colors = hearts ? LOVE_BULBS : BULBS;
          const color = colors[f % colors.length];
          const g = el('g', { transform: `translate(${cx.toFixed(0)} ${cy.toFixed(0)})` }, actors);
          for (let i = 0; i < 22; i++) {
            const a = (Math.PI * 2 * i) / 22;
            const d = 30 + rand(i + f) * 16;
            const [dx, dy] = hearts
              ? [2.6 * 16 * Math.sin(a) ** 3, -2.6 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]
              : [Math.cos(a) * d, Math.sin(a) * d + 10];
            el('circle', { r: 1.8, fill: i % 3 ? color : '#fff' }, g).animate(
              [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }],
              { duration: 1300, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
          }
          setTimeout(() => g.remove(), 1400);
        }, f * 520);
      }
    },
    // Oyun sonu: iki çocuk (sevgili ağacında bir çift) gelir, biri merdivene çıkıp süzülen topu ulaştığı kata asar.
    async ceremony(balls, n, { onHang, onDone } = {}) {
      const node = nodes.get(n);
      const to = layout(balls).get(n);
      if (!node || !to || reduced) { scene.update(balls); onHang?.(); onDone?.(); return; }
      const ball = node.g;
      ball.style.transition = 'none';
      const ladder = !to.ground;
      const ax = Math.min(W - 18, to.x + 10); // merdiven ve çocuğun durduğu yer
      const bx = ax + 30 < W - 8 ? ax + 30 : ax - 30;
      const hand = hearts ? 56 : 40; // topu tutan elin yerden yüksekliği
      const kidA = hearts ? drawPartner('#2b3f63', '#c8372d', '#ffd9b8', '#5a3a28', false, 1, true) : drawKid('#c8372d', '#2f7a55', '#ffd9b8', '#5a3a28', false);
      const kidB = hearts ? drawPartner('#c8372d', '#f4d9de', '#e9b98f', '#3b2416', true, -1, false) : drawKid('#2d5fa8', '#e2b65a', '#e9b98f', '#3b2416', true);
      const steps = el('g', {}, actors);
      steps.append(kidB, kidA);
      actors.appendChild(ball); // taşınırken çocukların önünde dursun
      kidA.style.transform = `translate(${W + 30}px, ${FEET}px)`;
      kidB.style.transform = `translate(${W + 60}px, ${FEET}px)`;
      kidA.classList.add('walking');
      kidB.classList.add('walking');
      await Promise.all([
        move(kidA, [at(W + 30, FEET), at(ax, FEET)], 1500, 'ease-out'),
        move(kidB, [at(W + 60, FEET), at(bx, FEET)], 1700, 'ease-out'),
      ]);
      kidA.classList.remove('walking');
      kidB.classList.remove('walking');
      let lad;
      if (ladder) {
        lad = drawLadder(ax, to.y + 30);
        steps.insertBefore(lad, kidB);
        await lad.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.34,1.3,.64,1)', fill: 'forwards' }).finished;
      }
      // Top süzüldüğü yerden çocuğun eline iner.
      await move(ball, [at(node.x, node.y), at(ax - 10, FEET - hand)], 800, 'cubic-bezier(.4,0,.2,1)');
      const top = ladder ? to.y + hand : FEET;
      const climb = ladder ? 500 + (FEET - top) * 3.2 : 0;
      if (ladder) {
        kidA.classList.add('climbing');
        await Promise.all([
          move(kidA, [at(ax, FEET), at(ax, top)], climb),
          move(ball, [at(ax - 10, FEET - hand), at(ax - 10, top - hand)], climb),
        ]);
        kidA.classList.remove('climbing');
      }
      await move(ball, [at(ax - 10, top - hand), at(to.x, to.y)], 450, 'cubic-bezier(.34,1.45,.64,1)');
      ball.getAnimations().forEach((a) => a.cancel());
      layer.appendChild(ball);
      scene.update(balls);
      requestAnimationFrame(() => (ball.style.transition = ''));
      scene.sparkle(n);
      svg.querySelector('.star')?.animate([{ transform: `translate(200px, ${tierY(10) - STEP * 1.75 - 6}px) scale(1)` }, { transform: `translate(200px, ${tierY(10) - STEP * 1.75 - 6}px) scale(1.35)` }, { transform: `translate(200px, ${tierY(10) - STEP * 1.75 - 6}px) scale(1)` }], { duration: 700 });
      onHang?.();
      if (ladder) {
        kidA.classList.add('climbing');
        await move(kidA, [at(ax, top), at(ax, FEET)], climb * 0.6);
        kidA.classList.remove('climbing');
        lad.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => lad.remove());
      }
      if (hearts) {
        // Çift yan yana gelir, el ele tutuşur; üstlerinde bir kalp atar.
        const low = to.y > BASE - 80; // aşağıda kalan topun önünü kapatmasınlar
        const px = low ? (to.x + 80 < W ? to.x + 34 : to.x - 60) : Math.min(ax, W - 46);
        await Promise.all([move(kidA, [at(ax, FEET), at(px, FEET)], 500), move(kidB, [at(bx, FEET), at(px + 26, FEET)], 500)]);
        el('path', { d: HEART, fill: '#e8415f', class: 'beat' }, el('g', { transform: `translate(${px + 13} ${FEET - 80})` }, actors));
      }
      for (const k of [kidA, kidB]) k.classList.add(hearts ? 'lean' : 'cheer');
      if (!to.ground) scene.fireworks(to.y < 200 ? 5 : 3);
      onDone?.();
    },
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
  return scene;
}
