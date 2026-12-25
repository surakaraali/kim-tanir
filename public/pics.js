import { L } from '/i18n.js';
// Her şıkkın küçük çizimi (viewBox 0 0 64 64), questions.js'teki listelerle aynı sırada: [soru][şık].
const O = '#3a2f2a';
const S = `stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const T = (x, y, size, fill, text) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle">${text}</text>`;
const around = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i)).join('');
const sparkle = (x, y, r, fill) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${fill}"/>`;
const burst = (cx, cy, r, color) => around(10, (a) => `<g transform="rotate(${a} ${cx} ${cy})"><path d="M${cx} ${cy - 4}V${cy - r + 3}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy - r}" r="2" fill="${color}"/></g>`);
const phone = `<rect x="16" y="6" width="28" height="52" rx="6" fill="#3d4a66" ${S}/><rect x="20" y="12" width="20" height="38" rx="2" fill="#e8f1fb"/>`;
const tulip = 'M22 14h20l-3 14q-3 6 0 12l2 8q1 3-3 3H26q-4 0-3-3l2-8q3-6 0-12z';
const simitHole = 'M12 34a20 20 0 1 0 40 0a20 20 0 1 0-40 0zM24 34a8 8 0 1 0 16 0a8 8 0 1 0-16 0z';
const diamond = (x, y) => `<path d="M${x} ${y - 10}l10 10-10 10-10-10z" fill="#e3a94a" ${S}/><path d="M${x - 6} ${y - 1}h12M${x - 4} ${y + 3}h8" stroke="#b77a2a" stroke-width="1.4"/><circle cx="${x}" cy="${y - 4}" r="2.2" fill="#7bbf5a"/>`;

const FRIENDS = [
  [ // Yaz / Kış
    `<g ${S}>${around(8, (a) => `<path transform="rotate(${a} 32 32)" d="M32 5v8"/>`)}</g><circle cx="32" cy="32" r="13" fill="#ffc93c" ${S}/><circle cx="27.5" cy="29.5" r="1.7" fill="${O}"/><circle cx="36.5" cy="29.5" r="1.7" fill="${O}"/><path d="M27 35q5 4.5 10 0" fill="none" ${S}/>`,
    `<g fill="none" stroke="#4a90c8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${around(6, (a) => `<path transform="rotate(${a} 32 32)" d="M32 32V7M25.5 12.5L32 19l6.5-6.5M28 23l4 4 4-4"/>`)}</g><circle cx="32" cy="32" r="3.5" fill="#4a90c8"/>`,
  ],
  [ // Çay / Kahve
    `<ellipse cx="32" cy="54" rx="20" ry="5" fill="#e74c3c" ${S}/><path d="${tulip}" fill="#fff6e6"/><path d="M23.6 21h16.8l-1.7 7.3q-3 6 0 12l1.7 7.2q.6 2.5-2.2 2.5H25.8q-2.8 0-2.2-2.5l1.7-7.2q3-6 0-12z" fill="#c0491d"/><path d="${tulip}" fill="none" ${S}/><path d="M27 24l1 4" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
    `<path d="M24 6q-3 4 0 8t0 8M32 4q-3 4 0 8t0 8M40 6q-3 4 0 8t0 8" fill="none" stroke="#b9a99a" stroke-width="2.4" stroke-linecap="round"/><path d="M44 34h3a7 7 0 0 1 0 14h-3" fill="none" ${S} stroke-width="3.2"/><path d="M14 30h30v18a9 9 0 0 1-9 9H23a9 9 0 0 1-9-9z" fill="#8a5a3b" ${S}/><ellipse cx="29" cy="30" rx="15" ry="3.4" fill="#4a2c1a" ${S}/><path d="M19 40v6" stroke="#b07a52" stroke-width="2.4" stroke-linecap="round"/>`,
  ],
  [ // Deniz kenarı / Dağ evi
    `<path d="M3 46q7-5 14 0t14 0 14 0 14 0v14H3z" fill="#4fa3d9" ${S}/><path d="M3 54q14-5 29 0t29 0v6H3z" fill="#f2d49b"/><path d="M34 24l-5 30" ${S} stroke-width="2.6"/><path d="M12 26q22-26 44 0z" fill="#e74c3c" ${S}/><path d="M27 12.5q-2 6 -1 13.5M41 12.5q2 6 1 13.5" stroke="#fff" stroke-width="3.2" fill="none"/><path d="M12 26q22-26 44 0z" fill="none" ${S}/><circle cx="10" cy="11" r="5" fill="#ffc93c" ${S} stroke-width="1.6"/>`,
    `<path d="M2 52L24 14l13 21 8-10 17 27z" fill="#8fa6c4" ${S}/><path d="M17.5 25L24 14l6.5 11-3.3-2.2-3.2 3.2-3.2-3.2z" fill="#fff" ${S} stroke-width="1.6"/><path d="M30 42l11-9 11 9v14H30z" fill="#a0522d" ${S}/><path d="M27 44l14-12 14 12" fill="none" ${S} stroke-width="3.2"/><rect x="37.5" y="45" width="7" height="7" fill="#ffd166" ${S} stroke-width="1.6"/><path d="M47 30v-5h4v8" fill="#6c4a3a" ${S} stroke-width="1.6"/><path d="M2 56h60" ${S}/>`,
  ],
  [ // Kedi / Köpek
    `<path d="M14 28l2-17 12 9zM50 28l-2-17-12 9z" fill="#f0a04b" ${S}/><path d="M17.5 23l1-7.5 6 5zM46.5 23l-1-7.5-6 5z" fill="#f7b6b6"/><ellipse cx="32" cy="37" rx="20" ry="17" fill="#f0a04b" ${S}/><path d="M28 23l1 5M32 22v6M36 23l-1 5" stroke="#c97a2b" stroke-width="2" stroke-linecap="round"/><ellipse cx="24.5" cy="35" rx="2.3" ry="3.2" fill="${O}"/><ellipse cx="39.5" cy="35" rx="2.3" ry="3.2" fill="${O}"/><path d="M30 41h4l-2 2.5z" fill="#e0707a" ${S} stroke-width="1.4"/><path d="M32 43.5q-2 3-5 2M32 43.5q2 3 5 2" fill="none" ${S} stroke-width="1.6"/><path d="M20 41l-11-1.5M20 44l-11 2.5M44 41l11-1.5M44 44l11 2.5" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`,
    `<ellipse cx="32" cy="35" rx="17" ry="18" fill="#e8c9a0" ${S}/><ellipse cx="40" cy="26" rx="5.5" ry="4.5" fill="#c8a272"/><path d="M17 19q-9 4-7 24q2 4 8 0z" fill="#8a5a3b" ${S}/><path d="M47 19q9 4 7 24q-2 4-8 0z" fill="#8a5a3b" ${S}/><circle cx="26" cy="32" r="2.4" fill="${O}"/><circle cx="38" cy="32" r="2.4" fill="${O}"/><ellipse cx="32" cy="43" rx="9.5" ry="7.5" fill="#fff4e4" ${S}/><path d="M30 47q2 6 4 0z" fill="#e0707a" ${S} stroke-width="1.4"/><ellipse cx="32" cy="40" rx="3.6" ry="2.5" fill="${O}"/><path d="M32 42.5v3" ${S} stroke-width="1.6"/>`,
  ],
  [ // Hep dolu / %3'te yaşarım
    `<rect x="6" y="19" width="46" height="28" rx="6" fill="#fff" ${S}/><rect x="52" y="27" width="6" height="12" rx="2" fill="#3d4a66" ${S} stroke-width="1.6"/><rect x="10.5" y="23.5" width="8" height="19" rx="2" fill="#4caf50"/><rect x="20" y="23.5" width="8" height="19" rx="2" fill="#4caf50"/><rect x="29.5" y="23.5" width="8" height="19" rx="2" fill="#4caf50"/><rect x="39" y="23.5" width="8" height="19" rx="2" fill="#4caf50"/><path d="M30 50l-5 9h5l-3 5 8-9h-5l3-5z" fill="#ffd166" ${S} stroke-width="1.6"/>${sparkle(56, 9, 5, '#ffd166')}${sparkle(8, 9, 3.5, '#9be29f')}`,
    `<rect x="6" y="19" width="46" height="28" rx="6" fill="#fff" ${S}/><rect x="52" y="27" width="6" height="12" rx="2" fill="#3d4a66" ${S} stroke-width="1.6"/><rect x="10.5" y="23.5" width="4" height="19" rx="1.5" fill="#e74c3c"/>${T(32, 38, 13, '#e74c3c', L('%3', '3%'))}<path d="M54 2q-4.5 6.5 0 9q4.5-2.5 0-9z" fill="#7cc7ff" ${S} stroke-width="1.4"/><path d="M14 54l4 4M22 52l1 6M34 52l-1 6M42 54l-4 4" stroke="#e74c3c" stroke-width="2.2" stroke-linecap="round"/>`,
  ],
  [ // Gece kuşu / Sabah insanı
    `<path d="M52 4a9 9 0 1 0 9 13 7 7 0 1 1-9-13z" fill="#ffe08a" ${S} stroke-width="1.6"/><path d="M14 26l3-12 8 8M46 26l-3-12-8 8" fill="#8a6a4a" ${S}/><ellipse cx="30" cy="40" rx="17" ry="19" fill="#8a6a4a" ${S}/><ellipse cx="30" cy="47" rx="10" ry="10" fill="#e8d3b0"/><path d="M25 44l2.5 2 2.5-2 2.5 2 2.5-2M25 50l2.5 2 2.5-2 2.5 2 2.5-2" fill="none" stroke="#b08a5f" stroke-width="1.4"/><circle cx="23" cy="32" r="6.5" fill="#fff" ${S}/><circle cx="37" cy="32" r="6.5" fill="#fff" ${S}/><circle cx="23.5" cy="32.5" r="2.8" fill="${O}"/><circle cx="37.5" cy="32.5" r="2.8" fill="${O}"/><path d="M28 37h4l-2 4z" fill="#f0a04b" ${S} stroke-width="1.4"/>${sparkle(10, 10, 4, '#ffe08a')}`,
    `<g ${S}><path d="M32 8v8M13 16l5.5 5.5M51 16l-5.5 5.5M5 33h7M52 33h7"/></g><path d="M15 41a17 17 0 0 1 34 0z" fill="#ffb347" ${S}/><circle cx="27" cy="33" r="1.7" fill="${O}"/><circle cx="37" cy="33" r="1.7" fill="${O}"/><path d="M28 36.5q4 3 8 0" fill="none" ${S} stroke-width="1.8"/><path d="M3 47q14-7 29 0t29 0v11H3z" fill="#9be29f" ${S}/><path d="M3 41h58" ${S}/>`,
  ],
  [ // Hemen dönerim / Görürüm, unuturum
    `${phone}<rect x="22" y="16" width="13" height="7" rx="3.5" fill="#c7d3e3"/><rect x="25" y="27" width="13" height="8" rx="4" fill="#4caf50"/><path d="M28.5 31l2 2 4-4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 4l-9 15h7l-5 13 12-18h-7l5-10z" fill="#ffd166" ${S} stroke-width="1.8"/>`,
    `${phone}<rect x="22" y="18" width="16" height="9" rx="4.5" fill="#c7d3e3"/><circle cx="26" cy="22.5" r="1.3" fill="#7b8797"/><circle cx="30" cy="22.5" r="1.3" fill="#7b8797"/><circle cx="34" cy="22.5" r="1.3" fill="#7b8797"/><path d="M24 40l2 2 4-4M28 40l2 2 4-4" stroke="#7b8797" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="10" r="9" fill="#e74c3c" ${S}/>${T(46, 13.5, 9.5, '#fff', '99')}`,
  ],
  [ // Tatlı / Tuzlu
    `<path d="M18 35h28l-4 22H22z" fill="#7cc7ff" ${S}/><path d="M25 37l1.5 18M32 37v18M39 37l-1.5 18" stroke="#4a90c8" stroke-width="1.6"/><path d="M15 36q-2-8 6-9q0-10 11-10t11 10q8 1 6 9z" fill="#ffa3d1" ${S}/><path d="M23 29l2.4-1M30 24l2.4 1M38 28l2.4-1M27 33l2 1M36 32h2.4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="13" r="4.5" fill="#e74c3c" ${S}/><path d="M32 8.5q1-4.5 5-5.5" fill="none" ${S} stroke-width="1.6"/>`,
    `<path d="${simitHole}" fill="#c9883f" fill-rule="evenodd" ${S}/><path d="M15 26q4 2 5 6M22 16q2 4 6 5M37 14q0 5 4 7M48 22q-3 3-1 7M51 39q-4 0-6 4M42 52q-2-4-6-4M27 54q1-4-2-7M14 45q4-1 6-5" fill="none" stroke="#9c6428" stroke-width="1.8" stroke-linecap="round"/>${around(12, (a) => `<ellipse transform="rotate(${a} 32 34)" cx="32" cy="19.5" rx=".9" ry="1.6" fill="#fff4d6"/>`)}`,
  ],
  [ // Sessiz okuyucu / Mesaj yağmuru
    `${phone}<rect x="22" y="16" width="13" height="7" rx="3.5" fill="#c7d3e3"/><rect x="22" y="26" width="15" height="7" rx="3.5" fill="#c7d3e3"/><rect x="22" y="36" width="11" height="7" rx="3.5" fill="#c7d3e3"/><circle cx="47" cy="12" r="10" fill="#ffd166" ${S}/><ellipse cx="43" cy="12" rx="3" ry="3.6" fill="#fff" ${S} stroke-width="1.4"/><ellipse cx="51" cy="12" rx="3" ry="3.6" fill="#fff" ${S} stroke-width="1.4"/><circle cx="44" cy="13" r="1.4" fill="${O}"/><circle cx="52" cy="13" r="1.4" fill="${O}"/>`,
    `${phone}<rect x="25" y="15" width="13" height="6" rx="3" fill="#4fa3d9"/><rect x="23" y="23.5" width="15" height="6" rx="3" fill="#4fa3d9"/><rect x="27" y="32" width="11" height="6" rx="3" fill="#4fa3d9"/><rect x="24" y="40.5" width="14" height="6" rx="3" fill="#4fa3d9"/><rect x="2" y="10" width="13" height="8" rx="4" fill="#ffa3d1" ${S} stroke-width="1.6"/><rect x="47" y="20" width="14" height="8" rx="4" fill="#9be29f" ${S} stroke-width="1.6"/><rect x="48" y="38" width="13" height="8" rx="4" fill="#ffd166" ${S} stroke-width="1.6"/><rect x="3" y="36" width="12" height="8" rx="4" fill="#7cc7ff" ${S} stroke-width="1.6"/><path d="M48 8l4 4M55 6l-1 5M5 52l4-3" stroke="#e74c3c" stroke-width="2" stroke-linecap="round"/>`,
  ],
  [ // Her şeyi planlarım / Son dakikacıyım
    `<rect x="13" y="10" width="38" height="49" rx="5" fill="#c9883f" ${S}/><rect x="17" y="16" width="30" height="39" rx="2" fill="#fff"/><rect x="24" y="5" width="16" height="9" rx="3" fill="#b9c3d0" ${S}/><path d="M21 25l2.5 2.5 4-4.5M21 35l2.5 2.5 4-4.5M21 45l2.5 2.5 4-4.5" stroke="#2f9e5b" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 26h11M31 36h11M31 46h8" stroke="#b9c3d0" stroke-width="2.4" stroke-linecap="round"/>`,
    `<path d="M20 11h24q0 12-9 19v4q9 7 9 19H20q0-12 9-19v-4q-9-7-9-19z" fill="#e8f1fb"/><path d="M28 24h8q-2 4-4 5q-2-1-4-5z" fill="#f2c14e"/><path d="M21.5 52q2-9 10.5-11q8.5 2 10.5 11z" fill="#f2c14e"/><path d="M32 29v13" stroke="#f2c14e" stroke-width="1.6"/><path d="M20 11h24q0 12-9 19v4q9 7 9 19H20q0-12 9-19v-4q-9-7-9-19z" fill="none" ${S}/><path d="M16 8h32M16 56h32" ${S} stroke-width="3.4"/><path d="M54 18q-4.5 6.5 0 9q4.5-2.5 0-9z" fill="#7cc7ff" ${S} stroke-width="1.4"/>`,
  ],
  [ // Erkenden / Geç kalarak
    `<circle cx="17" cy="14" r="6.5" fill="#e74c3c" ${S}/><circle cx="47" cy="14" r="6.5" fill="#e74c3c" ${S}/><path d="M21 52l-4 7M43 52l4 7" ${S} stroke-width="2.8"/><circle cx="32" cy="34" r="20" fill="#e74c3c" ${S}/><circle cx="32" cy="34" r="15" fill="#fff" ${S}/><path d="M32 34v-9M32 34l6 3.5" ${S} stroke-width="2.6"/><circle cx="49" cy="49" r="9" fill="#2f9e5b" ${S}/><path d="M45 49l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M5 52q0-5 7-5h27q9 0 12-10l3 1q0 15-14 18H9q-4 0-4-4z" fill="#c9d38a" ${S}/><path d="M50 38l1-11M54 39l5-8" ${S}/><circle cx="51" cy="26" r="2.4" fill="${O}"/><circle cx="59.5" cy="30" r="2.4" fill="${O}"/><circle cx="28" cy="34" r="14" fill="#c9883f" ${S}/><path d="M28 34m-3 0a3 3 0 1 1 6 0a6 6 0 1 1-12 0a9 9 0 1 1 18 0" fill="none" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/><path d="M4 30h6M2 38h5" stroke="#b9c3d0" stroke-width="2.4" stroke-linecap="round"/>`,
  ],
  [ // Önce fotoğrafını çekerim / Direkt yerim
    `<path d="M6 16V8h8M58 16V8h-8M6 48v8h8M58 48v8h-8" fill="none" ${S} stroke-width="2.8"/><ellipse cx="32" cy="38" rx="20" ry="9" fill="#fff" ${S}/><ellipse cx="32" cy="36" rx="12" ry="5" fill="#e3a94a" ${S} stroke-width="1.6"/><circle cx="28" cy="34" r="2" fill="#7bbf5a"/><circle cx="35" cy="33.5" r="2" fill="#e74c3c"/><circle cx="14" cy="16" r="2.6" fill="#e74c3c"/>${sparkle(48, 20, 6, '#ffd166')}`,
    `<ellipse cx="32" cy="42" rx="24" ry="12" fill="#fff" ${S}/><ellipse cx="32" cy="41" rx="15" ry="6.5" fill="none" stroke="#c7d3e3" stroke-width="1.6"/><circle cx="26" cy="42" r="1.4" fill="#c9883f"/><circle cx="35" cy="39" r="1.2" fill="#c9883f"/><circle cx="38" cy="44" r="1.4" fill="#c9883f"/><g transform="rotate(28 40 26)"><rect x="38" y="20" width="4.5" height="26" rx="2.2" fill="#b9c3d0" ${S} stroke-width="1.8"/><path d="M34.5 4v10q0 5 5.75 5t5.75-5V4M40.25 4v10" fill="#b9c3d0" ${S} stroke-width="1.8"/></g><path d="M3 20h9M5 28h8M2 12h6" stroke="#b9c3d0" stroke-width="2.4" stroke-linecap="round"/>`,
  ],
  [ // Pizza / Döner
    `<path d="M32 59L10 15q22-10 44 0z" fill="#ffd166" ${S}/><path d="M10 15q22-10 44 0l-2.4 5q-19.6-9-39.2 0z" fill="#d9903f" ${S}/><circle cx="26" cy="27" r="4.2" fill="#d64541" ${S} stroke-width="1.6"/><circle cx="38" cy="29" r="4.2" fill="#d64541" ${S} stroke-width="1.6"/><circle cx="32" cy="41" r="3.6" fill="#d64541" ${S} stroke-width="1.6"/><ellipse cx="25" cy="37" rx="2" ry="3" fill="#4caf50"/><ellipse cx="38" cy="38" rx="1.6" ry="2.6" fill="#4caf50"/>`,
    `<path d="M32 3v58" stroke="#8796ab" stroke-width="3" stroke-linecap="round"/><path d="M17 12h30l-6 42H23z" fill="#b5652f" ${S}/><path d="M18.5 21h27M19.8 30h24.4M21 39h22M22.2 47h19.6" stroke="#8a4a22" stroke-width="2"/><path d="M23 16q2 2 4 0M37 25q2 2 4 0M26 34q2 2 4 0M34 43q2 2 4 0" stroke="#e8a866" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="12" rx="15" ry="3.4" fill="#d9903f" ${S}/>`,
  ],
  [ // Haftaya yayarım / Bir gecede bitiririm
    `<rect x="8" y="12" width="48" height="46" rx="5" fill="#fff" ${S}/><path d="M8 24V17a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v7z" fill="#e74c3c" ${S}/><path d="M20 7v9M44 7v9" ${S} stroke-width="3"/><rect x="14" y="29" width="10" height="10" rx="2" fill="#f1f4f8"/><rect x="27" y="29" width="10" height="10" rx="2" fill="#f1f4f8"/><rect x="40" y="29" width="10" height="10" rx="2" fill="#f1f4f8"/><rect x="14" y="43" width="10" height="10" rx="2" fill="#f1f4f8"/><rect x="27" y="43" width="10" height="10" rx="2" fill="#f1f4f8"/><rect x="40" y="43" width="10" height="10" rx="2" fill="#f1f4f8"/><path d="M17.5 31.5l4 2.5-4 2.5z" fill="#4fa3d9"/><path d="M43.5 31.5l4 2.5-4 2.5z" fill="#4fa3d9"/><path d="M30.5 45.5l4 2.5-4 2.5z" fill="#4fa3d9"/>`,
    `<path d="M20 10l8 8M44 10l-8 8" ${S}/><rect x="6" y="18" width="46" height="32" rx="4" fill="#3d4a66" ${S}/><rect x="10" y="22" width="38" height="24" rx="2" fill="#7cc7ff"/><path d="M25 28l10 6-10 6z" fill="#fff"/><path d="M53 2a9 9 0 1 0 9 13 7 7 0 1 1-9-13z" fill="#ffe08a" ${S} stroke-width="1.6"/>${T(29, 60, 8, '#3a2f2a', '10/10')}`,
  ],
  [ // Evde / Dışarıda
    `<path d="M45 22v-9h6v14" fill="#c0392b" ${S}/><path d="M12 30L32 12l20 18v27H12z" fill="#f2d49b" ${S}/><path d="M7 33L32 10l25 23" fill="none" stroke="#c0392b" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="25" y="41" width="12" height="16" rx="2" fill="#8a5a3b" ${S}/><rect x="40" y="33" width="8" height="8" fill="#ffd166" ${S} stroke-width="1.6"/><rect x="16" y="33" width="6" height="6" fill="#ffd166" ${S} stroke-width="1.6"/><path d="M48 9q-3-3 0-6" fill="none" stroke="#c7d3e3" stroke-width="2" stroke-linecap="round"/>`,
    `${burst(22, 22, 16, '#ff6b5e')}${burst(45, 34, 13, '#7cc7ff')}${burst(20, 49, 9, '#ffd166')}<circle cx="22" cy="22" r="3" fill="#ff6b5e"/><circle cx="45" cy="34" r="2.6" fill="#7cc7ff"/>${sparkle(50, 10, 4, '#ffd166')}${sparkle(52, 54, 3.5, '#ffa3d1')}`,
  ],
  [ // Mezeler / Tatlılar
    `<ellipse cx="32" cy="38" rx="28" ry="18" fill="#fff" ${S}/><ellipse cx="32" cy="38" rx="22" ry="13" fill="none" stroke="#d9e2ec" stroke-width="1.6"/><circle cx="21" cy="34" r="7.5" fill="#f0e1c0" ${S}/><circle cx="21" cy="34" r="2" fill="#c0491d"/><circle cx="40" cy="32" r="7.5" fill="#e74c3c" ${S}/><path d="M37 30l2 1M41 34l2-1M39 28l1 2" stroke="#7bbf5a" stroke-width="1.6" stroke-linecap="round"/><circle cx="31" cy="46" r="6.5" fill="#e9f3dc" ${S}/><path d="M29 45l2 1 2-2" stroke="#7bbf5a" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="46" cy="45" rx="2.8" ry="3.4" fill="#3a3330"/><ellipse cx="50" cy="40" rx="2.4" ry="3" fill="#6b7a3a"/>`,
    `<ellipse cx="32" cy="47" rx="28" ry="10" fill="#c9d3e0" ${S}/><ellipse cx="32" cy="45" rx="22" ry="6.5" fill="#dfe6ee"/>${diamond(20, 36)}${diamond(44, 36)}${diamond(32, 28)}`,
  ],
  [ // Tutarım / Ocak bitmeden bırakırım
    `<circle cx="28" cy="36" r="22" fill="#fff" ${S}/><circle cx="28" cy="36" r="15" fill="#e74c3c" ${S}/><circle cx="28" cy="36" r="8" fill="#fff" ${S}/><circle cx="28" cy="36" r="3" fill="#e74c3c"/><path d="M28 36L55 9" ${S} stroke-width="3"/><path d="M48 8l7 1 1 7M51 5l4 4 4 0" fill="none" ${S}/>`,
    `<rect x="9" y="12" width="46" height="45" rx="5" fill="#fff" ${S}/><path d="M9 17a5 5 0 0 1 5-5h36a5 5 0 0 1 5 5v8H9z" fill="#e74c3c" ${S}/>${T(32, 22.5, 7.5, '#fff', L('OCAK', 'JAN'))}<path d="M21 7v9M43 7v9" ${S} stroke-width="3"/>${T(32, 49, 19, O, '3')}<path d="M18 31l28 20M46 31L18 51" stroke="#e74c3c" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
  ],
  [ // Sürpriz bir şey / İstediğim şey
    `<rect x="12" y="29" width="40" height="28" rx="2" fill="#7c5cc4" ${S}/><rect x="9" y="22" width="46" height="9" rx="2" fill="#9a7ae0" ${S}/><path d="M30 22h4v35h-4z" fill="#ffd166" ${S} stroke-width="1.6"/><path d="M32 22q-11-12-15-4q2 5 15 4q11-12 15-4q-2 5-15 4" fill="#ffd166" ${S} stroke-width="1.8"/>${T(21.5, 51, 17, '#fff', '?')}${T(43, 51, 17, '#fff', '?')}`,
    `<path d="M13 7h29l9 9v41H13z" fill="#fff" ${S}/><path d="M42 7v9h9" fill="none" ${S}/><path d="M19 19l2 2 4-4" stroke="#2f9e5b" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 19h10M19 29h22M19 36h14" stroke="#b9c3d0" stroke-width="2.4" stroke-linecap="round"/><path d="M44 45c-2-4-8.5-3-8.5 1.2 0 4.3 8.5 9.3 8.5 9.3s8.5-5 8.5-9.3c0-4.2-6.5-5.2-8.5-1.2z" fill="#e74c3c" ${S} stroke-width="1.8"/>`,
  ],
  [ // Dışarı koşarım / Battaniyeye sarılırım
    `<path d="M2 57q16-8 30-4t30-2v9H2z" fill="#e8f1fb" ${S} stroke-width="1.6"/><path d="M10 46h38q8 0 8-8" fill="none" stroke="#c0392b" stroke-width="3.4" stroke-linecap="round"/><path d="M19 39v7M40 39v7" ${S}/><rect x="13" y="33" width="35" height="7" rx="2" fill="#c9883f" ${S}/><path d="M4 28h9M2 36h7" stroke="#b9c3d0" stroke-width="2.4" stroke-linecap="round"/>${sparkle(30, 14, 4, '#7cc7ff')}${sparkle(46, 20, 3, '#7cc7ff')}${sparkle(16, 16, 2.5, '#7cc7ff')}`,
    `<path d="M13 59q-2-26 6-38q6-10 13-10t13 10q8 12 6 38z" fill="#e85d75" ${S}/><path d="M17 36h30M15 47h34M24 22v37M40 22v37" stroke="#f7a1b0" stroke-width="2.2"/><ellipse cx="32" cy="26" rx="8.5" ry="8" fill="#ffd9b8" ${S}/><path d="M27.5 26q1.6 1.6 3.2 0M33.3 26q1.6 1.6 3.2 0" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/><circle cx="26.5" cy="29" r="1.4" fill="#f2a0a0"/><circle cx="37.5" cy="29" r="1.4" fill="#f2a0a0"/><path d="M21.5 25q1-14 10.5-14t10.5 14q-4-7-10.5-7t-10.5 7z" fill="#e85d75" ${S}/><path d="M50 8q-3 3 0 6t0 6M56 10q-3 3 0 6" fill="none" stroke="#c7d3e3" stroke-width="2" stroke-linecap="round"/>`,
  ],
  [ // Bağırarak sayarım / Uyuyakalmışımdır
    `<path d="M7 27h9l23-13v34L16 35H7z" fill="#ffd166" ${S}/><path d="M16 35l3 13h6l-2-13" fill="#e2b65a" ${S}/><ellipse cx="39" cy="31" rx="3.4" ry="17" fill="#e74c3c" ${S}/><path d="M48 21q4.5 10 0 20M55 14q8 17 0 34" fill="none" ${S} stroke-width="2.6"/>${T(55, 12, 9, '#e74c3c', '3')}`,
    `<path d="M5 45q0-10 10-10h34q10 0 10 10t-10 10H15q-10 0-10-10z" fill="#fff" ${S}/><path d="M12 39q4 6 0 12M52 39q-4 6 0 12" fill="none" stroke="#d9e2ec" stroke-width="1.8" stroke-linecap="round"/><path d="M24 5a13 13 0 1 0 13 21a10 10 0 1 1-13-21z" fill="#ffe08a" ${S}/><path d="M22 17q2 2 4 0" fill="none" ${S} stroke-width="1.6"/>${T(46, 22, 13, '#7b8797', 'Z')}${T(55, 12, 9, '#7b8797', 'z')}`,
  ],
];

// Sevgili ve aile sorularının ortak parçaları
const heart = (x, y, k = 1, fill = '#e74c3c') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 10C-4 6-12 1-12-5-12-11-4-12 0-6 4-12 12-11 12-5 12 1 4 6 0 10Z" fill="${fill}" stroke="${O}" stroke-width="${2.2 / k}" stroke-linejoin="round"/>`;
const EYES = {
  open: (x, y, r) => `<circle cx="${x - r * 0.36}" cy="${y - r * 0.12}" r="${r * 0.12}" fill="${O}"/><circle cx="${x + r * 0.36}" cy="${y - r * 0.12}" r="${r * 0.12}" fill="${O}"/>`,
  shut: (x, y, r) => [-0.4, 0.4].map((d) => `<path d="M${x + d * r - r * 0.2} ${y - r * 0.12}q${r * 0.2} ${r * 0.2} ${r * 0.4} 0" fill="none" ${S}/>`).join(''),
  happy: (x, y, r) => [-0.4, 0.4].map((d) => `<path d="M${x + d * r - r * 0.2} ${y - r * 0.05}q${r * 0.2} ${-r * 0.3} ${r * 0.4} 0" fill="none" ${S}/>`).join(''),
};
const MOUTHS = {
  smile: (x, y, r) => `<path d="M${x - r * 0.4} ${y + r * 0.3}q${r * 0.4} ${r * 0.4} ${r * 0.8} 0" fill="none" ${S}/>`,
  sad: (x, y, r) => `<path d="M${x - r * 0.35} ${y + r * 0.55}q${r * 0.35} ${-r * 0.35} ${r * 0.7} 0" fill="none" ${S}/>`,
  flat: (x, y, r) => `<path d="M${x - r * 0.3} ${y + r * 0.42}h${r * 0.6}" ${S}/>`,
  laugh: (x, y, r) => `<path d="M${x - r * 0.5} ${y + r * 0.2}h${r}q${-r * 0.1} ${r * 0.55} ${-r * 0.5} ${r * 0.55}t${-r * 0.5} ${-r * 0.55}z" fill="#a33a3a" ${S}/>`,
};
const face = (x, y, r, fill, eyes, mouth) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${S}/>${EYES[eyes](x, y, r)}${MOUTHS[mouth]?.(x, y, r) ?? ''}`;
const bubble = (x, y, w, h, fill) => `<path d="M${x + 5} ${y}h${w - 10}q5 0 5 5v${h - 10}q0 5-5 5H${x + 14}l-7 6v-6h-2q-5 0-5-5v-${h - 10}q0-5 5-5z" fill="${fill}" ${S}/>`;
const SUN = '#ffd166';
const moon = `<path d="M52 4a9 9 0 1 0 9 13 7 7 0 1 1-9-13z" fill="#ffe08a" ${S} stroke-width="1.6"/>`;
const calendar = `<rect x="8" y="12" width="48" height="46" rx="5" fill="#fff" ${S}/><path d="M8 24V17a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v7z" fill="#e74c3c" ${S}/><path d="M20 7v9M44 7v9" ${S} stroke-width="3"/>`;
const frame = `<rect x="6" y="8" width="52" height="48" rx="3" fill="#c9883f" ${S}/><rect x="12" y="14" width="40" height="36" fill="#cfe6f7" ${S} stroke-width="1.6"/>`;
const gift = `<rect x="12" y="31" width="40" height="27" rx="2" fill="#2f9e5b" ${S}/><path d="M29 31h6v27h-6z" fill="${SUN}" ${S} stroke-width="1.6"/>`;
const pot = `<path d="M22 6q-3 4 0 7t0 7M32 4q-3 4 0 8t0 8M42 6q-3 4 0 7t0 7" fill="none" stroke="#b9a99a" stroke-width="2.4" stroke-linecap="round"/><path d="M11 36H5M53 36h6" ${S} stroke-width="4"/><path d="M11 30h42v19a8 8 0 0 1-8 8H19a8 8 0 0 1-8-8z" fill="#e74c3c" ${S}/><rect x="8" y="25" width="48" height="6" rx="3" fill="#f27a6c" ${S}/><path d="M18 38v9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
const camera = `<path d="M22 32l3-5h14l3 5z" fill="#3d4a66" ${S}/><rect x="6" y="31" width="52" height="29" rx="5" fill="#5a6b8c" ${S}/><circle cx="32" cy="46" r="11" fill="#e8f1fb" ${S}/><circle cx="51" cy="37" r="2.4" fill="#e74c3c"/>`;
const taste = `${face(27, 35, 21, SUN, 'happy', '')}<path d="M18 42q9 7 17 0l-2 8q-5 4-9 0z" fill="#f2788a" ${S}/><path d="M36 47l20-20" ${S} stroke-width="4"/><ellipse transform="rotate(-45 35 48)" cx="35" cy="48" rx="7" ry="4.6" fill="#c9883f" ${S}/>${sparkle(54, 11, 5, '#ffb347')}`;

const LOVE = [
  [ // Kahve içmeye / Akşam yemeğine
    FRIENDS[1][1],
    `<ellipse cx="32" cy="54" rx="28" ry="6" fill="#e74c3c" ${S}/><rect x="28.5" y="24" width="7" height="27" fill="#fff6e6" ${S}/><path d="M32 6q7 9 0 14q-7-5 0-14z" fill="#ffb347" ${S}/><path d="M32 20v4" ${S}/>${[13, 51].map((x) => `<path d="M${x - 7} 25h14q0 12-7 13t-7-13z" fill="#fff" ${S}/><path d="M${x - 6} 30h12q-1.500 7-6 7.500t-6-7.500z" fill="#a8324a"/><path d="M${x} 38v13M${x - 5} 52h10" ${S}/>`).join('')}`,
  ],
  [FRIENDS[6][0], FRIENDS[9][1]], // Anında açarım / Biraz bekletirim
  [ // Açık açık söylerim / Anlamanı beklerim
    `${bubble(6, 6, 52, 42, '#fff')}${heart(32, 28, 1.25)}`,
    `${face(24, 43, 17, SUN, 'open', 'flat')}<circle cx="39" cy="26" r="2.600" fill="#fff" ${S} stroke-width="1.6"/><path d="M40 20a7 7 0 0 1 1-13q8-7 14 0a7 7 0 0 1 0 13z" fill="#fff" ${S}/>${heart(48, 14, 0.42)}`,
  ],
  [ // Susarım / Hemen konuşurum
    `${face(32, 32, 24, SUN, 'open', '')}<path d="M20 43h24M23 40v6M28 40v6M33 40v6M38 40v6" ${S}/><path d="M44 43l5 6" ${S}/><rect x="46" y="47" width="6" height="8" rx="2" fill="#b9c3d0" ${S} stroke-width="1.6"/>`,
    `${bubble(4, 5, 36, 24, '#7cc7ff')}${bubble(22, 30, 38, 22, '#ffa3d1')}<path d="M11 14h20M11 21h13M29 38h23M29 45h15" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  ],
  [ // Belli ederim / "Yok bir şey" derim
    `${face(32, 35, 23, '#9bcf7a', 'open', 'sad')}<path d="M18 24l10 5M46 24l-10 5" ${S} stroke-width="3"/><path d="M14 9q-3-3 0-6M32 8q-3-3 0-6M50 9q-3-3 0-6" fill="none" stroke="#e74c3c" stroke-width="2.4" stroke-linecap="round"/>`,
    `${face(22, 43, 17, SUN, 'open', 'flat')}${bubble(28, 5, 33, 19, '#fff')}<g fill="${O}"><circle cx="37" cy="14.500" r="2.200"/><circle cx="44.500" cy="14.500" r="2.200"/><circle cx="52" cy="14.500" r="2.200"/></g>`,
  ],
  [ // Romantik / Korku
    `<rect x="7" y="26" width="50" height="31" rx="4" fill="#3d4a66" ${S}/><path d="M7 26l-2-9 48-12 2.400 9z" fill="#fff" ${S}/><path d="M14 15l6 7M26 12l6 7M38 9l6 7" ${S} stroke-width="4"/>${heart(32, 42, 0.95)}`,
    `<path d="M12 56V30a20 22 0 0 1 40 0v26l-6.700-6-6.600 6-6.700-6-6.700 6-6.600-6z" fill="#fff" ${S}/><ellipse cx="25" cy="28" rx="3.200" ry="4.600" fill="${O}"/><ellipse cx="39" cy="28" rx="3.200" ry="4.600" fill="${O}"/><ellipse cx="32" cy="39" rx="3.600" ry="5" fill="${O}"/>`,
  ],
  [ // Hemen seçerim / "Fark etmez" derim
    `<path d="M10 9l22 5 22-5v44l-22 5-22-5z" fill="#fff6e6" ${S}/><path d="M32 14v44" ${S}/><path d="M16 21l10 2M16 29l10 2M16 37l10 2" stroke="#c9b9a0" stroke-width="2.400" stroke-linecap="round"/><circle cx="43" cy="33" r="8.500" fill="#2f9e5b" ${S}/><path d="M39 33l3 3 5.500-6" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `${face(32, 27, 18, SUN, 'open', 'flat')}<path d="M14 56q-9-3-10-13M50 56q9-3 10-13" fill="none" ${S} stroke-width="5"/><path d="M4 43l-1-5M4 43l4-4M60 43l1-5M60 43l-4-4" ${S} stroke-width="2.600"/>${T(32, 59, 15, '#7b8797', '?')}`,
  ],
  [ // Üç kıyafet denerim / 5 dakikada çıkarım
    `<path d="M4 13h56" ${S} stroke-width="3"/>${[[14, '#7cc7ff'], [50, '#9be29f'], [32, '#ff7fae']].map(([x, c]) => `<path d="M${x} 13v5l-6 5h12l-6-5" fill="none" ${S}/><path d="M${x - 6} 23h12l-1.500 10 6.500 21h-22l6.500-21z" fill="${c}" ${S}/>`).join('')}`,
    `<path d="M28 5h8v7h-8zM49 15l4 4" fill="#b9c3d0" ${S} stroke-width="2.800"/><circle cx="32" cy="35" r="23" fill="#4fa3d9" ${S}/><circle cx="32" cy="35" r="17" fill="#fff" ${S}/>${T(32, 43, 23, '#e74c3c', '5')}`,
  ],
  [ // Çiçek / El yazısı mektup
    `<path d="M32 34L22 22M32 34V16M32 34l11-12" stroke="#4caf50" stroke-width="3" stroke-linecap="round"/>${[[19, 19, '#ff7fae'], [45, 19, '#ffd166'], [32, 12, '#e74c3c']].map(([x, y, c]) => `${around(5, (a) => `<circle transform="rotate(${a} ${x} ${y})" cx="${x}" cy="${y - 5}" r="4.200" fill="${c}" ${S} stroke-width="1.400"/>`)}<circle cx="${x}" cy="${y}" r="3" fill="#fff6e6"/>`).join('')}<path d="M14 30h36L36 60h-8z" fill="#e3c7a0" ${S}/><path d="M23 46h18" stroke="#e74c3c" stroke-width="4"/>`,
    `<path d="M14 6h36v34H14z" fill="#fff" ${S}/><path d="M20 14q3-3 6 0t6 0 6 0 6 0M20 21q3-3 6 0t6 0 6 0" fill="none" stroke="#4a90c8" stroke-width="2" stroke-linecap="round"/><path d="M5 26l27 18 27-18v32H5z" fill="#f7b6c4" ${S}/><path d="M5 58l20-18M59 58L39 40" ${S}/>${heart(32, 46, 0.6)}`,
  ],
  [ // Gün batımı / Yağmurda yürümek
    `<rect x="4" y="8" width="56" height="48" rx="6" fill="#ffb37a" ${S}/><circle cx="32" cy="36" r="13" fill="#ff6b5e" ${S}/><path d="M4 37h56v13a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#4f7fb8" ${S}/><path d="M25 43h14M21 49h22" stroke="#ffb37a" stroke-width="2.600" stroke-linecap="round"/><path d="M12 18q3-3 5 0q2-3 5 0" fill="none" ${S} stroke-width="1.800"/>`,
    `<path d="M32 28v24q0 6 5 6t5-5" fill="none" ${S} stroke-width="3"/><path d="M6 31a26 24 0 0 1 52 0q-4.400-4-8.700 0-4.300-4-8.600 0-4.400-4-8.700 0-4.300-4-8.700 0-4.300-4-8.600 0-4.400-4-8.700 0z" fill="#e74c3c" ${S}/><path d="M12 41l-2 6M22 40l-2 6M52 41l-2 6M20 53l-2 5M54 54l-1.500 4" stroke="#4fa3d9" stroke-width="2.600" stroke-linecap="round"/>`,
  ],
  [ // Montunu alırım / "Üşümedim" derim
    `<path d="M22 9h20l13 9 4 32-10 2-2-19v26H17V33l-2 19-10-2 4-32z" fill="#2d6f8e" ${S}/><path d="M22 9l10 11L42 9" fill="#f2d49b" ${S}/><path d="M32 20v39" ${S}/><circle cx="36" cy="32" r="1.600" fill="${SUN}"/><circle cx="36" cy="42" r="1.600" fill="${SUN}"/>`,
    `${face(32, 35, 20, '#a9d6f5', 'open', '')}<path d="M22 45l3.300-3 3.300 3 3.400-3 3.300 3 3.400-3 3.300 3" fill="none" ${S}/><path d="M6 27q-4 4 0 8t0 8M58 27q4 4 0 8t0 8" fill="none" stroke="#4a90c8" stroke-width="2.600" stroke-linecap="round"/>${sparkle(14, 11, 5, '#4a90c8')}${sparkle(50, 11, 5, '#4a90c8')}`,
  ],
  [ // Asla unutmam / Telefon hatırlatır
    `${calendar}${heart(32, 42, 1.05)}`,
    `${phone}<path d="M23 39q3-2 3-9a5 5 0 0 1 10 0q0 7 3 9z" fill="${SUN}" ${S} stroke-width="1.800"/><circle cx="31" cy="42" r="2" fill="${O}"/><path d="M50 15q6 7 0 14M56 10q9 12 0 24M9 15q-5 7 0 14" fill="none" stroke="#e74c3c" stroke-width="2.600" stroke-linecap="round"/>`,
  ],
  [ // Sana yazarım / Dizi izlerim
    `${phone}<rect x="22" y="16" width="12" height="7" rx="3.500" fill="#c7d3e3"/><rect x="22" y="27" width="16" height="8" rx="4" fill="#ff7fae"/><rect x="26" y="39" width="12" height="7" rx="3.500" fill="#ff7fae"/>${heart(49, 40, 0.7)}${moon}`,
    FRIENDS[13][1],
  ],
  [ // Her durak planlı / Yol nereye götürürse
    `<path d="M5 14l18-6 18 6 18-6v42l-18 6-18-6-18 6z" fill="#dff0d0" ${S}/><path d="M23 8v42M41 14v42" ${S} stroke-width="1.600"/><path d="M12 43q7-12 14-7t12-5 9-9" fill="none" stroke="#e74c3c" stroke-width="2.600" stroke-dasharray="4 4" stroke-linecap="round"/><circle cx="12" cy="43" r="3" fill="#e74c3c"/><path d="M48 27q-7-8-7-13a7 7 0 0 1 14 0q0 5-7 13z" fill="#e74c3c" ${S}/><circle cx="48" cy="14" r="2.400" fill="#fff"/>`,
    `<circle cx="32" cy="33" r="26" fill="#c9883f" ${S}/><circle cx="32" cy="33" r="20" fill="#fff6e6" ${S}/><path d="M32 15v4M32 47v4M14 33h4M46 33h4" ${S}/><path d="M43 21l-7 16-15 8 7-16z" fill="#fff" ${S}/><path d="M43 21l-7 16-8-8z" fill="#e74c3c" ${S}/>`,
  ],
  [ // Adımla / Tatlı bir lakapla
    `<path d="M32 4v12" ${S} stroke-width="3"/><rect x="6" y="15" width="52" height="40" rx="6" fill="#4fa3d9" ${S}/><rect x="11" y="27" width="42" height="22" rx="3" fill="#fff"/><path d="M17 42q4-13 7-6t7-3 6 4 10-1" fill="none" ${S} stroke-width="2.600"/><path d="M26 21h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    `<path d="M13 23h38q7 8 5 20t-10 15H18Q10 55 8 43t5-20z" fill="#ffb347" ${S}/><rect x="11" y="13" width="42" height="10" rx="4" fill="#fff6e6" ${S}/><path d="M15 23q2 10 6 3t6 5 6-6 6 4 8-6z" fill="${SUN}" ${S} stroke-width="1.600"/>${heart(32, 43, 0.85)}`,
  ],
  [pot, taste], // Ben pişiririm / Ben tadına bakarım
  [ // Seni dansa çekerim / Oturup dinlerim
    `<path d="M32 2v10" ${S}/><circle cx="32" cy="32" r="20" fill="#c9b6f2" ${S}/><path d="M13 26h38M13 38h38M32 12q-14 20 0 40M32 12q14 20 0 40" fill="none" ${S} stroke-width="1.600"/><path d="M24 27h6v10h-6z" fill="#fff"/><path d="M35 15h6v10h-6z" fill="${SUN}"/><path d="M42 39h6l-4 7h-4z" fill="#ff7fae"/>${sparkle(8, 13, 6, SUN)}${sparkle(56, 53, 6, '#ff7fae')}${sparkle(9, 54, 4, '#7cc7ff')}`,
    `${face(32, 36, 19, SUN, 'shut', 'smile')}<path d="M12 36V32a20 20 0 0 1 40 0v4" fill="none" ${S} stroke-width="4"/><rect x="7" y="31" width="9" height="15" rx="4" fill="#e74c3c" ${S}/><rect x="48" y="31" width="9" height="15" rx="4" fill="#e74c3c" ${S}/><path d="M55 20V7l6-2v11" fill="none" ${S}/><circle cx="53" cy="20" r="2.600" fill="${O}"/>`,
  ],
  [ // Sesli mesaj atarım / Destan yazarım
    `<rect x="22" y="5" width="20" height="33" rx="10" fill="#4caf50" ${S}/><path d="M28 14h8M28 20h8M28 26h8" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M14 28a18 18 0 0 0 36 0M32 46v12M23 58h18" fill="none" ${S} stroke-width="3"/><path d="M6 20v12M58 20v12" stroke="#4caf50" stroke-width="3" stroke-linecap="round"/>`,
    `<path d="M14 11q0-6 6-6h32q-6 0-6 6v42q0 6-6 6H8q6 0 6-6z" fill="#fff6e6" ${S}/><path d="M52 5q6 0 6 6H46q0-6 6-6zM8 59q-6 0-6-6h12" fill="#e3c7a0" ${S}/><path d="M20 15h20M20 22h20M20 29h17M20 36h20M20 43h18M20 50h12" stroke="#7b8797" stroke-width="2.400" stroke-linecap="round"/>`,
  ],
  [ // Evde film izleyelim / Dışarıda kutlayalım
    `<g fill="#fff6e6" ${S}><circle cx="20" cy="20" r="7"/><circle cx="44" cy="20" r="7"/><circle cx="32" cy="14" r="8"/><circle cx="27" cy="23" r="6"/><circle cx="38" cy="23" r="6"/></g><path d="M11 25h42l-6 34H17z" fill="#fff" ${S}/><path d="M18 25h7l2.500 34h-6.800zM39 25h7l-2.700 34h-6.800z" fill="#e74c3c"/><path d="M11 25h42l-6 34H17z" fill="none" ${S}/>`,
    FRIENDS[14][1],
  ],
  [ // 40 poz çekerim / Tek pozda hallederim
    `${[[-14, '#ffa3d1'], [10, '#9be29f'], [0, '#7cc7ff']].map(([a, c]) => `<g transform="rotate(${a} 32 60)"><rect x="18" y="4" width="28" height="30" rx="2" fill="#fff" ${S}/><rect x="22" y="8" width="20" height="18" fill="${c}"/></g>`).join('')}${heart(32, 17, 0.5)}${camera}${T(32, 50.5, 12, O, '40')}`,
    `${camera}${heart(32, 46, 0.6)}<circle cx="50" cy="16" r="10" fill="#2f9e5b" ${S}/>${T(50, 21, 14, '#fff', '1')}${sparkle(17, 17, 7, '#ffb347')}`,
  ],
];

const FAMILY = [
  [ // Odamda / Mutfakta
    `<path d="M6 14v44M58 32v26" ${S} stroke-width="4"/><rect x="6" y="38" width="52" height="13" rx="2" fill="#fff" ${S}/><path d="M24 38q0-9 9-9h17q8 0 8 9v8H24z" fill="#7c9fe0" ${S}/><rect x="9" y="29" width="15" height="10" rx="4" fill="#fff" ${S}/>${moon}`,
    `<rect x="14" y="4" width="36" height="54" rx="5" fill="#d5ecf2" ${S}/><path d="M14 24h36M20 11v8M20 30v11" ${S} stroke-width="3"/><path d="M20 58v3M44 58v3" ${S} stroke-width="3"/>${heart(39, 14, 0.4)}<rect x="31" y="31" width="13" height="10" fill="${SUN}" ${S} stroke-width="1.600"/>`,
  ],
  [FRIENDS[10][0], FRIENDS[19][1]], // Erkenden hazırım / Zorla uyanırım
  [ // Sadece okurum / Çiçekli günaydın atarım
    FRIENDS[8][0],
    `${phone}<path d="M30 46V32" stroke="#4caf50" stroke-width="3"/><path d="M30 42q6-1 7-6q-6 0-7 6z" fill="#4caf50"/>${around(6, (a) => `<circle transform="rotate(${a} 30 25)" cx="30" cy="19.500" r="3.600" fill="#ff7fae" ${S} stroke-width="1.200"/>`)}<circle cx="30" cy="25" r="3.200" fill="${SUN}"/><circle cx="52" cy="13" r="6" fill="${SUN}" ${S}/>${around(8, (a) => `<path transform="rotate(${a} 52 13)" d="M52 4V2" ${S} stroke-width="1.800"/>`)}`,
  ],
  [ // Uslu / Yaramaz
    `<ellipse cx="32" cy="8" rx="13" ry="4" fill="none" stroke="#f2c14e" stroke-width="3.400"/>${face(32, 37, 21, '#ffd9b8', 'happy', 'smile')}<circle cx="19" cy="42" r="3" fill="#f2a0a0"/><circle cx="45" cy="42" r="3" fill="#f2a0a0"/>`,
    `<path d="M32 60V38M32 38Q17 34 17 14M32 38q15-4 15-24" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M32 60V38M32 38Q17 34 17 14M32 38q15-4 15-24" fill="none" stroke="#a0693a" stroke-width="5" stroke-linecap="round"/><path d="M17 15l12 10M47 15L35 25" stroke="#e74c3c" stroke-width="3.400" stroke-linecap="round"/><circle cx="32" cy="25" r="5" fill="#8796ab" ${S}/>`,
  ],
  [ // Yaprak sarma / Mantı
    `<ellipse cx="32" cy="45" rx="29" ry="13" fill="#fff" ${S}/>${[[17, 40], [31, 40], [45, 40], [24, 31], [38, 31]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 4.500}" width="15" height="9.500" rx="4.700" fill="#6f8f3a" ${S}/><path d="M${x - 2} ${y - 4}l3 8.500M${x + 3} ${y - 4}l2 7" stroke="#4e6a25" stroke-width="1.400"/>`).join('')}<path d="M44 24a8 8 0 0 1 14 7z" fill="#ffe066" ${S}/>`,
    `<path d="M4 32h56q-2 25-28 25T4 32z" fill="#4fa3d9" ${S}/><ellipse cx="32" cy="32" rx="28" ry="10" fill="#fff" ${S}/>${[[19, 31], [32, 28], [45, 31], [27, 36], [39, 36]].map(([x, y]) => `<path d="M${x - 5} ${y + 3}l1-6 4-2.500 4 2.500 1 6z" fill="#f2d49b" ${S} stroke-width="1.400"/>`).join('')}<path d="M14 33q8 5 15-1t14 2 8-3" fill="none" stroke="#e2512f" stroke-width="2.800" stroke-linecap="round"/>`,
  ],
  [ // Hemen yıkarım / Ortadan kaybolurum
    `<ellipse cx="32" cy="50" rx="25" ry="7" fill="#c7d3e3" ${S}/><ellipse cx="32" cy="43" rx="25" ry="7" fill="#fff" ${S}/><ellipse cx="32" cy="36" rx="25" ry="7" fill="#fff" ${S}/><rect x="20" y="19" width="26" height="14" rx="3" fill="${SUN}" ${S}/><path d="M20 24h26" stroke="#4caf50" stroke-width="5"/><path d="M20 19h26v14H20z" fill="none" ${S}/><g fill="#d8f0ff" ${S} stroke-width="1.600"><circle cx="12" cy="20" r="5"/><circle cx="53" cy="15" r="6"/><circle cx="28" cy="9" r="4"/><circle cx="56" cy="29" r="3"/></g>`,
    `<path d="M41 11q9 0 9 11v29l-4.500-4-4.500 4-4.500-4-4.500 4V22q0-11 9-11z" fill="none" ${S} stroke-dasharray="4 4"/><g fill="#dfe6ee" ${S}><circle cx="13" cy="50" r="7"/><circle cx="24" cy="53" r="6"/><circle cx="17" cy="41" r="5"/></g><path d="M4 18h16M8 26h14M3 33h8" stroke="#b9c3d0" stroke-width="2.800" stroke-linecap="round"/>`,
  ],
  [ // Dizi / Maç
    `<path d="M22 4l10 9 10-9" fill="none" ${S}/><rect x="5" y="13" width="54" height="38" rx="5" fill="#3d4a66" ${S}/><rect x="10" y="18" width="44" height="28" rx="2" fill="#ffd9e6"/>${heart(32, 33, 0.9)}<path d="M18 51l-3 7M46 51l3 7" ${S} stroke-width="3"/>`,
    `<circle cx="32" cy="32" r="25" fill="#fff" ${S}/><path d="M32 22l9.500 7-3.600 11H26.100l-3.600-11z" fill="${O}"/><path d="M32 22V9M41.500 29l13-4M37.900 40l8 11M26.100 40l-8 11M22.500 29l-13-4" ${S}/><path d="M25 8.500l7 4 7-4M55.500 23l-3 8 4 6M48 50.500l-8 .5-3 5.500M16 50.500l8 .5 3 5.500M8.500 23l3 8-4 6" fill="none" ${S}/>`,
  ],
  [ // Yanlarında otururum / Odama kaçarım
    `<path d="M12 34V22q0-8 8-8h24q8 0 8 8v12" fill="#f0a04b" ${S}/><path d="M32 14v22" ${S} stroke-width="1.600"/><path d="M3 34q0-6 6-6t6 6v5h34v-5q0-6 6-6t6 6v15q0 3-3 3H6q-3 0-3-3z" fill="#e08a35" ${S}/><path d="M10 52v6M54 52v6" ${S} stroke-width="3.400"/>${heart(32, 5.500, 0.4)}`,
    `<rect x="24" y="5" width="32" height="54" fill="#3d4a66" ${S}/><path d="M24 5l22 6v48H24z" fill="#a0693a" ${S}/><circle cx="41" cy="34" r="2.400" fill="${SUN}"/><path d="M4 59h56" ${S}/><path d="M3 33h15M12 26l7 7-7 7" fill="none" stroke="#e74c3c" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>`,
  ],
  [ // İlk çalışta açarım / Sonra ben ararım
    `${phone}<circle cx="30" cy="31" r="8.500" fill="#2f9e5b"/><path d="M26 27q-1 8 8 8l1-2.500-3-1.300-1.200 1.200q-2-1-2.500-2.500l1.200-1.200-1.200-2.700z" fill="#fff"/><path d="M50 21q6 10 0 20M56 16q9 15 0 30M10 21q-5 10 0 20" fill="none" stroke="#2f9e5b" stroke-width="2.600" stroke-linecap="round"/>`,
    `${phone}<path d="M23 25l7 7 8-8M23 32v-7h7" fill="none" stroke="#e74c3c" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 41h12" stroke="#c7d3e3" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="10" r="9" fill="#e74c3c" ${S}/>${T(46, 13.5, 10, '#fff', '3')}`,
  ],
  [ // Haber veririm / Sessizce girerim
    FRIENDS[6][0],
    `${moon}<path d="M9 13h16v21q9 2 13 8 3 6-4 6H17q-8 0-8-8z" fill="#e85d75" ${S}/><path d="M9 13h16v7H9z" fill="#fff" ${S}/><path d="M34 48q4-2 3-7" fill="none" ${S}/><path d="M12 56h6M24 56h6M36 56h6" stroke="#b9c3d0" stroke-width="2.800" stroke-linecap="round"/>${T(50, 42, 12, '#7b8797', L('şşt', 'shh'))}`,
  ],
  [ // Kameraya gülerim / Gözüm kapalı çıkar
    `${frame}${face(32, 32, 14, SUN, 'open', 'laugh')}`,
    `${frame}${face(32, 32, 14, SUN, 'shut', 'flat')}<path d="M50 4l-3 5h5l-3 5" fill="none" stroke="#ffb347" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>`,
  ],
  [ // Ben yerim / Bölüşürüm
    `<ellipse cx="32" cy="53" rx="28" ry="7" fill="#fff" ${S}/><path d="M9 33l37-15q9 5 9 15v17H9z" fill="#ffe0b0" ${S}/><path d="M9 33l37-15q9 5 9 15z" fill="#ff9fc0" ${S}/><path d="M9 41h46" stroke="#e74c3c" stroke-width="3.400"/><circle cx="40" cy="17" r="5" fill="#e74c3c" ${S}/><path d="M40 12q1-5 5-6" fill="none" ${S} stroke-width="1.600"/>`,
    `${[[4, 24], [32, 40]].map(([x, y]) => `<ellipse cx="${x + 14}" cy="${y + 15}" rx="15" ry="4.500" fill="#fff" ${S}/><path d="M${x + 3} ${y + 2}l17-7q5 2 5 7v11H${x + 3}z" fill="#ffe0b0" ${S}/><path d="M${x + 3} ${y + 2}l17-7q5 2 5 7z" fill="#ff9fc0" ${S}/><path d="M${x + 3} ${y + 7}h22" stroke="#e74c3c" stroke-width="2.200"/>`).join('')}${heart(47, 17, 0.6)}`,
  ],
  [ // Kendim tamir ederim / Birini çağırırım
    `<g transform="rotate(45 32 32)"><path d="M27 20a11 11 0 0 1-2-17v9h14V3a11 11 0 0 1-2 17v32a5 5 0 0 1-10 0z" fill="#b9c3d0" ${S}/><circle cx="32" cy="52" r="1.800" fill="${O}"/></g><g transform="rotate(-45 32 32)"><path d="M30 4h4v28h-4z" fill="#dfe6ee" ${S}/><rect x="26" y="32" width="12" height="27" rx="5" fill="#e74c3c" ${S}/></g>`,
    `<path d="M13 9l10-3 6 14-7 5q4 11 14 16l6-7 14 7-4 11q-3 5-9 4Q14 48 9 18q0-6 4-9z" fill="#2f9e5b" ${S}/><path d="M38 17q8 2 10 10M40 7q15 3 18 18" fill="none" stroke="#2f9e5b" stroke-width="3" stroke-linecap="round"/>`,
  ],
  [ // Derli toplu / Savaş alanı
    `<path d="M5 54h54" ${S} stroke-width="4"/>${[[9, 16, 38, '#e74c3c'], [19, 20, 34, '#ffd166'], [29, 14, 40, '#4fa3d9'], [39, 22, 32, '#4caf50']].map(([x, y, h, c]) => `<rect x="${x}" y="${y}" width="9" height="${h}" rx="1" fill="${c}" ${S}/><path d="M${x + 2.500} ${y + 7}h4" stroke="#fff" stroke-width="2"/>`).join('')}${sparkle(55, 13, 6, SUN)}`,
    `<path d="M3 57q3-15 15-14 5-14 17-8 13-5 15 9 10 1 11 13z" fill="#7c9fe0" ${S}/><path d="M17 43q8 1 12 14M35 35q-3 10 6 22" fill="none" ${S}/><path d="M34 6h9v14q7 2 8 6t-4 4H36q-3-1-2-6z" fill="#ff7fae" ${S}/><path d="M34 11h9" stroke="#fff" stroke-width="3"/><path d="M8 14l9-5 6 4 4 13-10 5z" fill="${SUN}" ${S}/><path d="M22 47h8v7h-8z" fill="#e74c3c" ${S} stroke-width="1.600"/>`,
  ],
  [ // Menemen / Peynir ve zeytin
    `<path d="M3 30h9M52 30h9" ${S} stroke-width="5"/><circle cx="32" cy="32" r="23" fill="#4a5568" ${S}/><circle cx="32" cy="32" r="18" fill="#ef6a3a" ${S}/><path d="M20 28q5-6 10-1t9-3 6 7-7 7-9 4-9-5 0-9z" fill="${SUN}"/><circle cx="27" cy="38" r="3" fill="#fff6e6"/><path d="M36 26l5 3M24 24l4 3M37 40l5-2" stroke="#4caf50" stroke-width="3" stroke-linecap="round"/>`,
    `<ellipse cx="32" cy="46" rx="28" ry="12" fill="#fff" ${S}/><path d="M9 28l20-9 12 6v15l-20 7-12-5z" fill="#fff6e6" ${S}/><path d="M9 28l12 5 20-8M21 33v14" fill="none" ${S}/><circle cx="26" cy="39" r="1.600" fill="#dccaa8"/><circle cx="33" cy="34" r="1.600" fill="#dccaa8"/>${[[47, 38, '#4a4a3a'], [41, 47, '#7a8f3a'], [52, 46, '#4a4a3a']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="4.600" ry="5.400" fill="${c}" ${S} stroke-width="1.600"/><circle cx="${x - 1}" cy="${y - 2}" r="1.200" fill="#fff"/>`).join('')}`,
  ],
  [ // Kuralına göre oynarım / Ufak hile yaparım
    `<rect x="4" y="13" width="56" height="38" rx="4" fill="#fff" ${S}/><path d="M4 25.700h56M4 38.300h56M18 13v38M32 13v38M46 13v38" ${S} stroke-width="1.400"/>${T(11, 22.500, 8, O, '7')}${T(39, 22.500, 8, O, '35')}${T(25, 35, 8, O, '22')}${T(53, 35, 8, O, '61')}${T(11, 47.500, 8, O, '9')}${T(39, 47.500, 8, O, '48')}<g fill="#2f9e5b" opacity=".75"><circle cx="39" cy="19.500" r="5.500"/><circle cx="25" cy="32" r="5.500"/><circle cx="11" cy="45" r="5.500"/></g>`,
    `<g transform="rotate(16 47 22)"><rect x="38" y="6" width="19" height="27" rx="3" fill="#fff" ${S}/>${heart(47.5, 20, 0.55)}</g><circle cx="26" cy="38" r="21" fill="${SUN}" ${S}/><circle cx="19" cy="35" r="2.600" fill="${O}"/><path d="M29 36h8M14 27l8-2" ${S}/><path d="M18 46q9 5 16-3" fill="none" ${S}/>`,
  ],
  [ // Camdan bakarım / Hemen uyurum
    `<rect x="5" y="10" width="54" height="44" rx="10" fill="#e74c3c" ${S}/><path d="M12 47V24q0-8 8-8h24q8 0 8 8v23z" fill="#bfe3ff" ${S}/><path d="M12 47l12-17 8 9 7-6 13 14z" fill="#6fa86a" ${S}/><circle cx="42" cy="24" r="4" fill="${SUN}" ${S} stroke-width="1.600"/>`,
    `${face(28, 38, 21, SUN, 'open', '')}<path d="M7 32q21-7 42 0v7q-7 6-15 3-6-4-12 0-8 3-15-3z" fill="#7c5cc4" ${S}/><ellipse cx="28" cy="50" rx="3.200" ry="2.600" fill="${O}"/>${T(50, 19, 14, '#7b8797', 'Z')}${T(59, 9, 9, '#7b8797', 'z')}`,
  ],
  [ // Duygulanırım / Kahkaha atarım
    `${face(32, 32, 24, SUN, 'open', 'smile')}<path d="M21 34q-7 9-1 13q8-1 1-13z" fill="#7cc7ff" ${S} stroke-width="1.600"/><path d="M19 22l6-2M45 22l-6-2" ${S}/>`,
    `${face(32, 32, 24, SUN, 'happy', 'laugh')}<path d="M6 27q-7 6-3 10q7 1 3-10zM58 27q7 6 3 10q-7 1-3-10z" fill="#7cc7ff" ${S} stroke-width="1.600"/>`,
  ],
  [pot, taste], // Yemek yaparım / Tadına bakarım
  [ // Hemen / Gece yarısı
    `${gift}<g transform="rotate(-16 14 26)"><rect x="9" y="20" width="46" height="9" rx="2" fill="#4caf50" ${S}/><path d="M29 20h6v9h-6z" fill="${SUN}" ${S} stroke-width="1.600"/></g>${sparkle(48, 24, 5, '#ffb347')}${sparkle(18, 9, 4, '#e74c3c')}${sparkle(36, 7, 5, SUN)}`,
    `${gift}<rect x="9" y="24" width="46" height="9" rx="2" fill="#4caf50" ${S}/><path d="M29 24h6v9h-6z" fill="${SUN}" ${S} stroke-width="1.600"/><path d="M32 24q-11-12-15-4q2 5 15 4q11-12 15-4q-2 5-15 4" fill="${SUN}" ${S} stroke-width="1.800"/><circle cx="48" cy="46" r="13" fill="#fff" ${S}/><path d="M48 46v-9M48 46v-5.500" ${S} stroke-width="2.800"/><circle cx="48" cy="46" r="1.800" fill="${O}"/>`,
  ],
];

const PICS = { friends: FRIENDS, love: LOVE, family: FAMILY };
const wrap = (art) => `<span class="pic" aria-hidden="true"><svg viewBox="0 0 64 64">${art}</svg></span>`;
export const pic = (kind, q, c) => wrap(PICS[kind]?.[q]?.[c] ?? '');
// "Bu ağaç kimin için?" kartlarının çizimleri
export const KIND_PICS = {
  friends: wrap(`${face(22, 27, 16, SUN, 'happy', 'laugh')}${face(43, 39, 16, '#ffd9b8', 'open', 'smile')}`),
  love: wrap(heart(32, 34, 2)),
  family: wrap(FRIENDS[14][0]),
};
