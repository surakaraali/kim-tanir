// Kartopu: oyunun kardan adamı. Yüz ifadesi data-mood ile değişir (idle, happy, sad, wow), çizim tek parça kalır.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// viewBox 0 0 120 162 içinde çizilir; ağaç sahnesi aynı çizimi pencereden görünen küçük kardan adam olarak da kullanır.
export const SNOWMAN = `
  <defs>
    <radialGradient id="sm-snow" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#eef2f6"/><stop offset="1" stop-color="#cfd9e3"/></radialGradient>
    <linearGradient id="sm-hat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b8a62"/><stop offset="1" stop-color="#245a40"/></linearGradient>
  </defs>
  <ellipse cx="60" cy="156" rx="34" ry="5" fill="#000" opacity=".16"/>
  <g class="arm arm-l" fill="none" stroke="#6b4a32" stroke-width="3" stroke-linecap="round">
    <path d="M32 110 L8 96"/><path d="M16 101 L10 88"/><path d="M14 100 L3 102"/>
  </g>
  <g class="arm arm-r" fill="none" stroke="#6b4a32" stroke-width="3" stroke-linecap="round">
    <path d="M88 110 L112 96"/><path d="M104 101 L110 88"/><path d="M106 100 L117 102"/>
  </g>
  <circle cx="60" cy="120" r="36" fill="url(#sm-snow)" stroke="#c3cfdb" stroke-width="1.5"/>
  <circle cx="60" cy="112" r="3" fill="#3a3330"/><circle cx="60" cy="126" r="3" fill="#3a3330"/><circle cx="60" cy="140" r="3" fill="#3a3330"/>
  <circle cx="60" cy="64" r="28" fill="url(#sm-snow)" stroke="#c3cfdb" stroke-width="1.5"/>
  <path d="M70 96 L81 98 L85 130 L74 131 Z" fill="#b3352a"/>
  <path d="M72 106 L82 107 M73 116 L83 117" stroke="#efe3c6" stroke-width="3"/>
  <path d="M75 131 v5 M79 131 v5 M83 130 v5" stroke="#b3352a" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M35 86 Q60 99 85 86 L86 96 Q60 109 34 96 Z" fill="#b3352a"/>
  <path d="M46 92 l-2 10 M58 95 l-1 11 M71 93 l1 10" stroke="#efe3c6" stroke-width="3" opacity=".9"/>
  <path d="M34 52 Q36 22 60 20 Q84 22 86 52 Z" fill="url(#sm-hat)"/>
  <path d="M44 30 v20 M52 24 v27 M60 22 v29 M68 24 v27 M76 30 v20" stroke="#1d4a34" stroke-width="1.2" opacity=".5"/>
  <path d="M31 50 Q60 59 89 50 L89 59 Q60 68 31 59 Z" fill="#ebe3d3" stroke="#d3c7b0" stroke-width="1"/>
  <circle cx="60" cy="18" r="8" fill="#f6f1e8" stroke="#ddd3c2" stroke-width="1"/>
  <circle cx="44" cy="78" r="4.5" fill="#f19b9b" opacity=".5"/><circle cx="76" cy="78" r="4.5" fill="#f19b9b" opacity=".5"/>
  <g class="v v-dot eyes" fill="#3a3330"><circle cx="50" cy="68" r="3.4"/><circle cx="70" cy="68" r="3.4"/><circle cx="51" cy="67" r="1" fill="#fff"/><circle cx="71" cy="67" r="1" fill="#fff"/></g>
  <g class="v v-arc" fill="none" stroke="#3a3330" stroke-width="2.6" stroke-linecap="round"><path d="M46 69 Q50 63 54 69"/><path d="M66 69 Q70 63 74 69"/></g>
  <g class="v v-big" fill="#3a3330"><circle cx="50" cy="67" r="4.6"/><circle cx="70" cy="67" r="4.6"/><circle cx="51.5" cy="65.5" r="1.5" fill="#fff"/><circle cx="71.5" cy="65.5" r="1.5" fill="#fff"/></g>
  <g class="v v-sad" fill="none" stroke="#3a3330" stroke-width="2" stroke-linecap="round"><path d="M45 60 L54 63"/><path d="M75 60 L66 63"/></g>
  <path d="M59 72 L80 76 L59 78 Z" fill="#e8862f" stroke="#c96a1e" stroke-width="1" stroke-linejoin="round"/>
  <path class="v v-smile" d="M51 82 Q60 88 69 82" fill="none" stroke="#3a3330" stroke-width="2.4" stroke-linecap="round"/>
  <path class="v v-open" d="M50 81 Q60 93 70 81 Z" fill="#7a2f2f" stroke="#3a3330" stroke-width="1.6" stroke-linejoin="round"/>
  <path class="v v-frown" d="M52 86 Q60 80 68 86" fill="none" stroke="#3a3330" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse class="v v-o" cx="60" cy="84" rx="3.6" ry="4.4" fill="#7a2f2f" stroke="#3a3330" stroke-width="1.4"/>`;

const svg = (cls = '') => `<svg class="sm ${cls}" viewBox="0 0 120 162" aria-hidden="true">${SNOWMAN}</svg>`;

// Kardan adam ve konuşma balonu.
export const buddy = (text, mood = 'idle', cls = '') =>
  `<div class="buddy ${cls}" data-mood="${mood}">${svg()}<div class="bubble" aria-live="polite"><p>${text}</p></div></div>`;

// Balondaki sözü değiştirir; sevinçte zıplar, üzüntüde başını eğer.
export function say(root, text, mood = 'idle') {
  if (!root) return;
  root.dataset.mood = mood;
  const p = root.querySelector('.bubble p');
  p.innerHTML = text;
  if (reduced) return;
  root.querySelector('.bubble').animate([{ transform: 'scale(.92)', opacity: 0.4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.34,1.45,.64,1)' });
  const sm = root.querySelector('.sm');
  const frames = mood === 'happy' || mood === 'wow'
    ? [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }]
    : mood === 'sad'
      ? [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }];
  sm.animate(frames, { duration: 600, easing: 'ease-out' });
}
