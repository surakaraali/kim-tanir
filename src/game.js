// Oyun kuralları: ağdan bağımsız, saf fonksiyonlar (test edilebilsin diye ayrı).

export const LIMITS = { name: 20, text: 120, questions: 30, players: 20 };
export const COLORS = 8; // sayfadaki avatar renk sayısı

const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const key = (s) => s.toLocaleLowerCase('tr');

// Ev sahibinin gönderdiği soruları doğrular; geçersizse null döner.
export function parseQuestions(list) {
  if (!Array.isArray(list) || list.length < 1 || list.length > LIMITS.questions) return null;
  const out = [];
  for (const item of list) {
    const q = clean(item?.q, LIMITS.text);
    const options = Array.isArray(item?.options) ? item.options.map((o) => clean(o, LIMITS.text)).filter(Boolean) : [];
    const answer = Number(item?.answer);
    if (!q || options.length < 2 || options.length > 4) return null;
    if (new Set(options.map(key)).size !== options.length) return null; // aynı şık iki kez olursa cevap belirsiz
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
    out.push({ q, options, answer });
  }
  return out;
}

export function cleanName(name) {
  return clean(name, LIMITS.name);
}

export function newGame(hostId, hostName, questions) {
  return { hostId, hostName, questions, phase: 'lobby', index: 0, players: {}, picks: {} };
}

// Bağlı olmayan bir oyuncunun adıyla gelen kişi o kaydı devralır (ör. başka cihazdan dönen arkadaş).
export function join(game, id, name, onlineIds) {
  if (id === game.hostId) return 'Ev sahibi oyuncu olarak katılamaz.';
  if (key(name) === key(game.hostName)) return 'Bu isim alınmış, başka bir isim dene.';
  const same = Object.keys(game.players).find((pid) => pid !== id && key(game.players[pid].name) === key(name));
  if (same && onlineIds.includes(same)) return 'Bu isim alınmış, başka bir isim dene.';
  if (same) {
    game.players[id] = game.players[same];
    delete game.players[same];
    if (same in game.picks) game.picks[id] = game.picks[same];
    delete game.picks[same];
  }
  if (!game.players[id] && Object.keys(game.players).length >= LIMITS.players) return 'Oda dolu.';
  if (!game.players[id]) {
    // Boştaki ilk renk; ilk 8 kişi birbirinden farklı renkte olur.
    const used = new Set(Object.values(game.players).map((p) => p.color));
    const color = [...Array(COLORS).keys()].find((c) => !used.has(c)) ?? Object.keys(game.players).length % COLORS;
    game.players[id] = { name, score: 0, color };
  }
  game.players[id].name = name;
  return null;
}

export function start(game) {
  if (!Object.keys(game.players).length) return 'En az bir oyuncu gerekli.';
  for (const p of Object.values(game.players)) p.score = 0;
  Object.assign(game, { phase: 'question', index: 0, picks: {} });
  return null;
}

export function pick(game, id, choice) {
  const q = game.questions[game.index];
  if (game.phase !== 'question' || !game.players[id] || id in game.picks) return;
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return;
  game.picks[id] = choice;
}

// Bağlı oyuncuların hepsi cevapladı mı? (Cevap kendiliğinden açıklansın diye.)
export function allPicked(game, onlineIds) {
  const here = onlineIds.filter((pid) => pid in game.players);
  return game.phase === 'question' && here.length > 0 && here.every((pid) => pid in game.picks);
}

export function reveal(game) {
  if (game.phase !== 'question') return;
  const answer = game.questions[game.index].answer;
  for (const [id, c] of Object.entries(game.picks)) if (c === answer && game.players[id]) game.players[id].score++;
  game.phase = 'reveal';
}

export function next(game) {
  if (game.phase !== 'reveal') return;
  if (game.index + 1 >= game.questions.length) return void (game.phase = 'end');
  Object.assign(game, { phase: 'question', index: game.index + 1, picks: {} });
}

// Bir kişiye gönderilecek görünüm. Doğru cevap yalnızca açıklanınca gider.
export function view(game, id, onlineIds) {
  const q = game.questions[game.index];
  const players = Object.entries(game.players)
    .map(([pid, p]) => ({ name: p.name, score: p.score, color: p.color, answered: pid in game.picks, online: onlineIds.includes(pid), you: pid === id }))
    .sort((a, b) => b.score - a.score);
  const out = { phase: game.phase, hostName: game.hostName, isHost: id === game.hostId, players, index: game.index, total: game.questions.length };
  if (game.phase === 'question' || game.phase === 'reveal') {
    out.question = { q: q.q, options: q.options };
    out.yourPick = game.picks[id] ?? null;
  }
  if (game.phase === 'reveal') {
    out.answer = q.answer;
    out.picks = q.options.map((_, i) => Object.entries(game.picks).filter(([, c]) => c === i).map(([pid]) => game.players[pid]?.name).filter(Boolean));
  }
  return out;
}
