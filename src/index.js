import { QUESTIONS, SETS } from '../public/questions.js';
import { notifyNewTree } from './notify.js';
import { checkUsage } from './usage.js';

const level = (correct) => Math.floor(correct / 2); // 20 soru, 10 kat: her 2 doğru bir kat yukarı
// Cevaplar 5'erli gruplar halinde gelir (oyun başına 20 yerine 4 istek ve yazma). Sayfa doğru/yanlışı kendisi
// göstersin diye oyuncuya yalnızca içinde olduğu grubun doğru cevapları gider, 20'si birden değil.
const GROUP = 5;
const groupEnd = (q) => (Math.floor(q / GROUP) + 1) * GROUP;
const nextRight = (tree, answered) => JSON.parse(tree.answers).slice(answered, groupEnd(answered));
const MAX_BALLS = 300; // bir ağaçta en fazla top
const MAX_BODY = 4096;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const cleanName = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 20);
const nameKey = (s) => s.toLocaleLowerCase('tr');

function newId() {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => letters[b % letters.length]).join('');
}

// İngilizce paylaşılan linkler (/?l=en ve /en/a/…) WhatsApp, X gibi önizlemelerde İngilizce başlık ve görselle görünsün.
const EN_META = {
  description: 'Make your New Year tree and answer 20 questions about yourself. The better your friends know you, the higher their ornaments climb.',
  'og:title': 'Who Knows Me? How well do you know me?',
  'og:description': '20 questions, 10 levels. Every right answer lifts your ornament up the New Year tree.',
  'og:site_name': 'Who Knows Me?',
  'og:image': 'https://kimtanir.surakaraali.dev/og-en.jpg',
  'og:image:alt': 'A decorated New Year tree on a snowy night with a snowman, next to the words Who Knows Me?',
};
EN_META['twitter:title'] = EN_META['og:title'];
EN_META['twitter:description'] = EN_META['og:description'];
EN_META['twitter:image'] = EN_META['og:image'];
EN_META['twitter:image:alt'] = EN_META['og:image:alt'];

function englishMeta(res) {
  return new HTMLRewriter()
    .on('html', { element: (e) => e.setAttribute('lang', 'en') })
    .on('title', { element: (e) => e.setInnerContent('Who Knows Me?') })
    .on('meta', { element: (e) => { const v = EN_META[e.getAttribute('property') ?? e.getAttribute('name')]; if (v) e.setAttribute('content', v); } })
    .transform(res);
}

async function readBody(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try { return JSON.parse(text); } catch { return null; }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      const res = await env.ASSETS.fetch(request);
      const en = url.pathname.startsWith('/en/') || url.searchParams.get('l') === 'en';
      return en && res.headers.get('Content-Type')?.includes('text/html') ? englishMeta(res) : res;
    }
    const origin = request.headers.get('Origin');
    if (request.method === 'POST' && origin && new URL(origin).host !== url.host) return fail('İzin yok', 403);
    // Kişi başına hız sınırı: bir programın dakikada yüzlerce ağaç ya da top açmasını durdurur (Cloudflare Rate Limiting).
    const limiter = request.method === 'POST' && (url.pathname === '/api/trees' ? env.TREE_LIMIT : url.pathname.endsWith('/balls') ? env.JOIN_LIMIT : null);
    if (limiter && !(await limiter.limit({ key: request.headers.get('CF-Connecting-IP') ?? '' })).success) return fail('Biraz yavaşla, bir dakika sonra tekrar dene', 429);
    return api(request, env, url.pathname, ctx);
  },
  // Saatlik: Cloudflare'ın günlük sınırlarına yaklaşılırsa site sahibine mail (src/usage.js).
  async scheduled(event, env, ctx) {
    ctx.waitUntil(checkUsage(env));
  },
};

async function api(request, env, path, ctx) {
  const db = env.DB;
  if (request.method === 'POST' && path === '/api/trees') return createTree(db, await readBody(request), () => ctx?.waitUntil(notifyNewTree(env, db)));

  const m = path.match(/^\/api\/trees\/([a-z0-9]{8})(\/balls|\/answer|\/stats)?$/);
  if (!m) return fail('Bulunamadı', 404);
  const tree = await db.prepare('SELECT id, owner_name, answers, owner_key, kind FROM trees WHERE id = ?').bind(m[1]).first();
  if (!tree) return fail('Böyle bir ağaç yok', 404);
  const token = request.headers.get('X-Token') ?? '';

  if (request.method === 'GET' && (!m[2] || m[2] === '/stats')) {
    const view = await treeView(db, tree, token, request.headers.get('X-Owner'));
    if (!m[2]) return json(view);
    // Yeni sayfa karşılaştırmayı ağaçla birlikte alır; /stats yalnızca yayın sırasında açık kalan eski sayfalar için.
    return view.stats ? json(view.stats) : fail('Karşılaştırma oyunu bitirince açılır', 403);
  }
  if (request.method !== 'POST' || !m[2] || m[2] === '/stats' || !/^[\w-]{16,64}$/.test(token)) return fail('Geçersiz istek');
  const body = await readBody(request);
  if (!body) return fail('Geçersiz istek');
  if (m[2] === '/balls') return addBall(db, tree, token, body);
  return answer(db, tree, token, body);
}

async function createTree(db, body, onCreated) {
  const name = cleanName(body?.name);
  const answers = body?.answers;
  const kind = body?.kind ?? 'friends'; // yayın sırasında açık kalan eski sayfalar tür göndermez
  if (!name) return fail('Adını yaz');
  const valid = Array.isArray(answers) && answers.length === QUESTIONS.length &&
    answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < QUESTIONS[i].options.length);
  if (!valid) return fail('Her soruya bir cevap seç');
  if (!Object.keys(SETS).includes(kind)) return fail('Geçersiz istek');
  const id = newId();
  const ownerKey = crypto.randomUUID(); // yalnızca kuranın tarayıcısında durur, karşılaştırmayı açar
  await db.prepare('INSERT INTO trees (id, owner_name, answers, owner_key, kind, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, name, JSON.stringify(answers), ownerKey, kind, Date.now()).run();
  onCreated?.();
  return json({ id, ownerKey }, 201);
}

// Ağacı herkes görebilir. Doğru cevapların hepsi yalnızca stats içinde, o da ağacın sahibine ve oyunu bitirene gider.
async function treeView(db, tree, token, ownerKey) {
  const { results } = await db.prepare('SELECT token, name, answered, correct, choices FROM balls WHERE tree_id = ? ORDER BY id').bind(tree.id).all();
  const balls = results.map((b, i) => ({
    n: i, // sırası: sayfa rengi ve deseni buna göre seçer
    name: b.name,
    level: level(b.correct),
    answered: b.answered,
    done: b.answered >= QUESTIONS.length,
    you: b.token === token,
  }));
  const mine = results.find((b) => b.token === token);
  const canSee = (!!tree.owner_key && ownerKey === tree.owner_key) || mine?.answered >= QUESTIONS.length;
  return {
    id: tree.id, ownerName: tree.owner_name, kind: tree.kind, total: QUESTIONS.length, balls,
    you: mine ? { answered: mine.answered, correct: mine.correct, next: nextRight(tree, mine.answered) } : null,
    ...(canSee && { stats: stats(tree, results, mine) }),
  };
}

async function addBall(db, tree, token, body) {
  const name = cleanName(body.name);
  if (!name) return fail('Adını yaz');
  if (nameKey(name) === nameKey(tree.owner_name)) return fail('Bu isim ağacın sahibinin, başka bir isim yaz', 409);
  const mine = await db.prepare('SELECT 1 AS x FROM balls WHERE tree_id = ? AND token = ?').bind(tree.id, token).first();
  if (!mine) {
    const count = await db.prepare('SELECT COUNT(*) AS n FROM balls WHERE tree_id = ?').bind(tree.id).first();
    if (count.n >= MAX_BALLS) return fail('Bu ağaç doldu', 409);
    try {
      await db.prepare('INSERT INTO balls (tree_id, token, name, name_key, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(tree.id, token, name, nameKey(name), Date.now()).run();
    } catch (e) {
      if (String(e.message).includes('name_key')) {
        // Başka tarayıcıdan dönen arkadaş (ör. Instagram'dan açıp sonra Safari'den) bitmemiş topuna devam eder; bitmiş toplar kilitli.
        // Aynı adlı iki ayrı arkadaş birbirinin oyununu sessizce almasın: önce sorulur, "benim" derse (resume) devralır.
        if (body.resume !== true) {
          const other = await db.prepare('SELECT answered FROM balls WHERE tree_id = ? AND name_key = ?').bind(tree.id, nameKey(name)).first();
          if (other && other.answered < QUESTIONS.length) return json({ error: 'Bu isimle yarım kalmış bir top var', code: 'resume' }, 409);
          return fail('Bu isimde bir top zaten var, başka bir isim yaz', 409);
        }
        const moved = await db.prepare('UPDATE balls SET token = ? WHERE tree_id = ? AND name_key = ? AND answered < ?')
          .bind(token, tree.id, nameKey(name), QUESTIONS.length).run();
        if (!moved.meta.changes) return fail('Bu isimde bir top zaten var, başka bir isim yaz', 409);
      } else if (!String(e.message).includes('token')) throw e; // aynı tarayıcıdan iki istek: ilki kazandı
    }
  }
  return json(await treeView(db, tree, token));
}

async function answer(db, tree, token, body) {
  const { q } = body;
  const choices = body.choices ?? [body.choice]; // tek "choice": yayın sırasında açık kalan eski sayfalar
  if (!Number.isInteger(q) || q < 0 || q >= QUESTIONS.length) return fail('Geçersiz soru');
  if (!Array.isArray(choices) || !choices.length || q + choices.length > groupEnd(q) ||
    !choices.every((c, i) => Number.isInteger(c) && c >= 0 && c < QUESTIONS[q + i].options.length)) return fail('Geçersiz cevap');
  const right = nextRight(tree, q);
  const hits = choices.filter((c, i) => c === right[i]).length;
  // Yalnızca sıradaki soru kabul edilir; çift dokunuş ya da geri dönüp yeniden cevaplama sayılmaz.
  const ball = await db.prepare('UPDATE balls SET answered = answered + ?, correct = correct + ?, choices = choices || ? WHERE tree_id = ? AND token = ? AND answered = ? RETURNING answered, correct')
    .bind(choices.length, hits, choices.join(''), tree.id, token, q).first();
  if (!ball) return fail('Bu soru zaten cevaplandı', 409);
  const last = choices.length - 1;
  return json({ hit: choices[last] === right[last], answer: right[last], answered: ball.answered, correct: ball.correct, level: level(ball.correct), next: nextRight(tree, ball.answered) });
}

// Soru soru kim ne dedi. Doğru cevapları içerir; kimin göreceğine treeView karar verir.
function stats(tree, results, mine) {
  const answers = JSON.parse(tree.answers);
  return {
    questions: QUESTIONS.map((q, i) => {
      const counts = q.options.map(() => 0);
      for (const b of results) if (b.choices.length > i) counts[Number(b.choices[i])]++;
      return { answer: answers[i], counts, yours: mine && mine.choices.length > i ? Number(mine.choices[i]) : null };
    }),
  };
}
