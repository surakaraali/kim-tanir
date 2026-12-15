import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../src/index.js';
import { QUESTIONS } from '../public/questions.js';

// Gerçek SQLite üzerinde D1'in kullandığımız kadarı.
function env() {
  const db = new DatabaseSync(':memory:');
  for (const f of ['0001_init.sql', '0002_choices.sql']) db.exec(readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { DB: { prepare: (sql) => stmt(sql) } };
}

const call = async (e, method, path, body, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['X-Token'] = token;
  const res = await worker.fetch(new Request(`https://kim.test${path}`, { method, headers, body: body && JSON.stringify(body) }), e);
  return { status: res.status, ...(await res.json()) };
};

const answers = QUESTIONS.map((_, i) => i % 2);
const SELIN = 'selin-token-0000000001';
const AHMET = 'ahmet-token-0000000002';

test('ağaç kurulur, doğru cevaplar dışarı sızmaz', async () => {
  const e = env();
  assert.equal((await call(e, 'POST', '/api/trees', { name: 'Şura', answers: answers.slice(1) })).status, 400);
  const { id, status, ownerKey } = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  assert.equal(status, 201);
  assert.ok(ownerKey);
  const tree = await call(e, 'GET', `/api/trees/${id}`);
  assert.equal(tree.ownerName, 'Şura');
  assert.ok(!JSON.stringify(tree).includes('answers'));
  assert.ok(!JSON.stringify(tree).includes(ownerKey));
});

test('arkadaş top asar, bildikçe kat çıkar, aynı soru iki kez sayılmaz', async () => {
  const e = env();
  const { id } = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  assert.equal((await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'şura' }, SELIN)).status, 409);
  await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin' }, SELIN);

  const first = await call(e, 'POST', `/api/trees/${id}/answer`, { q: 0, choice: 0 }, SELIN);
  assert.deepEqual([first.hit, first.answer, first.level], [true, 0, 0]);
  assert.equal((await call(e, 'POST', `/api/trees/${id}/answer`, { q: 0, choice: 0 }, SELIN)).status, 409);
  assert.equal((await call(e, 'POST', `/api/trees/${id}/answer`, { q: 5, choice: 0 }, SELIN)).status, 409);

  const second = await call(e, 'POST', `/api/trees/${id}/answer`, { q: 1, choice: 1 }, SELIN);
  assert.equal(second.level, 1); // iki doğru = bir kat
  const miss = await call(e, 'POST', `/api/trees/${id}/answer`, { q: 2, choice: 1 }, SELIN);
  assert.deepEqual([miss.hit, miss.answer, miss.correct], [false, 0, 2]);
  assert.equal((await call(e, 'POST', `/api/trees/${id}/answer`, { q: 3, choice: 2 }, SELIN)).status, 400); // üçüncü şık yok

  // Ahmet hepsini bilir, tepeye çıkar.
  await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Ahmet' }, AHMET);
  for (let q = 0; q < QUESTIONS.length; q++) await call(e, 'POST', `/api/trees/${id}/answer`, { q, choice: answers[q] }, AHMET);
  const tree = await call(e, 'GET', `/api/trees/${id}`, null, AHMET);
  assert.deepEqual(tree.balls.map((b) => [b.name, b.level, b.done, b.you]), [['Selin', 1, false, false], ['Ahmet', 10, true, true]]);
  assert.deepEqual(tree.you, { answered: 20, correct: 20 });
});

test('karşılaştırma: yalnızca sahibi ve bitiren görür, sayılar doğru', async () => {
  const e = env();
  const { id, ownerKey } = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  const stats = (token, owner) => worker.fetch(new Request(`https://kim.test/api/trees/${id}/stats`, { headers: { 'X-Token': token ?? '', ...(owner ? { 'X-Owner': owner } : {}) } }), e);

  await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin' }, SELIN);
  await call(e, 'POST', `/api/trees/${id}/answer`, { q: 0, choice: 1 }, SELIN);
  assert.equal((await stats(SELIN)).status, 403); // bitirmeden cevaplar görünmez
  assert.equal((await stats(SELIN, 'yanlis-anahtar')).status, 403);

  const owner = await (await stats(null, ownerKey)).json();
  assert.deepEqual(owner.questions[0], { answer: 0, counts: [0, 1], yours: null });
  assert.deepEqual(owner.questions[1].counts, [0, 0]);

  await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Ahmet' }, AHMET);
  for (let q = 0; q < QUESTIONS.length; q++) await call(e, 'POST', `/api/trees/${id}/answer`, { q, choice: answers[q] }, AHMET);
  const ahmet = await (await stats(AHMET)).json();
  assert.deepEqual(ahmet.questions[0], { answer: 0, counts: [1, 1], yours: 0 });
});

test('başka tarayıcıdan dönen arkadaş bitmemiş topuna devam eder, bitmiş top kilitli', async () => {
  const e = env();
  const { id } = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  const SAFARI = 'selin-safari-0000000003';
  await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin' }, SELIN);
  await call(e, 'POST', `/api/trees/${id}/answer`, { q: 0, choice: 0 }, SELIN);

  const back = await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'selin' }, SAFARI);
  assert.equal(back.status, 200);
  assert.equal(back.you.answered, 1); // kaldığı yerden
  assert.equal(back.balls.length, 1); // ikinci bir top açılmadı
  assert.equal((await call(e, 'POST', `/api/trees/${id}/answer`, { q: 1, choice: 1 }, SELIN)).status, 409); // eski tarayıcı artık oynayamaz

  for (let q = 1; q < QUESTIONS.length; q++) await call(e, 'POST', `/api/trees/${id}/answer`, { q, choice: answers[q] }, SAFARI);
  assert.equal((await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin' }, AHMET)).status, 409); // bitmiş top alınamaz
});

test('başka siteden gelen istek reddedilir', async () => {
  const e = env();
  const res = await worker.fetch(new Request('https://kim.test/api/trees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://kotu.example' },
    body: JSON.stringify({ name: 'Şura', answers }),
  }), e);
  assert.equal(res.status, 403);
});
