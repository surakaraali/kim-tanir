import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { QUESTIONS, SETS } from '../public/questions.js';
import { env } from './fake-d1.js';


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

test('her tür ağacın 20 sorusu, ikişer şıkkı ve iki dili var', () => {
  for (const [kind, set] of Object.entries(SETS)) for (const lang of ['tr', 'en']) {
    assert.equal(set[lang].length, 20, `${kind} ${lang}`);
    for (const q of set[lang]) assert.ok(q.q && q.options.length === 2 && q.options.every(Boolean), `${kind} ${lang}: ${q.q}`);
  }
});

test('ağacın türü saklanır, tür göndermeyen eski sayfa arkadaş ağacı kurar', async () => {
  const e = env();
  const make = (kind) => call(e, 'POST', '/api/trees', { name: 'Şura', answers, kind });
  for (const kind of ['love', 'family']) assert.equal((await call(e, 'GET', `/api/trees/${(await make(kind)).id}`)).kind, kind);
  assert.equal((await call(e, 'GET', `/api/trees/${(await make()).id}`)).kind, 'friends');
  for (const bad of ['toString', 'x', 3, ['love']]) assert.equal((await make(bad)).status, 400);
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
  assert.deepEqual(tree.you, { answered: 20, correct: 20, next: [] });
});

test('cevaplar 5erli grupla kaydedilir, oyuncuya yalnızca içinde olduğu grup açılır', async () => {
  const e = env();
  const { id } = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  const send = (q, choices) => call(e, 'POST', `/api/trees/${id}/answer`, { q, choices }, SELIN);
  const joined = await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin' }, SELIN);
  assert.deepEqual(joined.you.next, answers.slice(0, 5));
  assert.equal((await call(e, 'GET', `/api/trees/${id}`, null, AHMET)).you, null); // katılmayana hiçbiri

  assert.equal((await send(0, answers.slice(0, 6))).status, 400); // gruptan uzun
  assert.equal((await send(0, [])).status, 400);
  assert.equal((await send(0, [0, 2])).status, 400); // olmayan şık

  const part = await send(0, [0, 0]); // yarıda bırakıp dönen: 1 doğru, 1 yanlış
  assert.deepEqual([part.answered, part.correct, part.next], [2, 1, answers.slice(2, 5)]);
  assert.equal((await send(0, [0, 0])).status, 409); // aynı grup iki kez sayılmaz
  const rest = await send(2, answers.slice(2, 5));
  assert.deepEqual([rest.answered, rest.correct, rest.next], [5, 4, answers.slice(5, 10)]);
  for (const q of [5, 10, 15]) await send(q, answers.slice(q, q + 5));
  const { you, stats } = await call(e, 'GET', `/api/trees/${id}`, null, SELIN);
  assert.deepEqual(you, { answered: 20, correct: 19, next: [] });
  assert.deepEqual(stats.questions[1], { answer: 1, counts: [1, 0], yours: 0 });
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

  // Aynı karşılaştırma ağaçla birlikte de gelir, ama yalnızca aynı kişilere.
  assert.deepEqual((await call(e, 'GET', `/api/trees/${id}`, null, AHMET)).stats, ahmet);
  assert.equal((await call(e, 'GET', `/api/trees/${id}`, null, SELIN)).stats, undefined);
  assert.equal((await call(e, 'GET', `/api/trees/${id}`)).stats, undefined);
});

test('başka tarayıcıdan dönen arkadaş bitmemiş topuna devam eder, bitmiş top kilitli', async () => {
  const e = env();
  const { id } = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  const SAFARI = 'selin-safari-0000000003';
  await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin' }, SELIN);
  await call(e, 'POST', `/api/trees/${id}/answer`, { q: 0, choice: 0 }, SELIN);

  const ask = await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'selin' }, SAFARI);
  assert.equal(ask.status, 409); // önce "senin mi?" diye sorulur, aynı adlı başka biri sessizce devralamaz
  assert.equal(ask.code, 'resume');
  const back = await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'selin', resume: true }, SAFARI);
  assert.equal(back.status, 200);
  assert.equal(back.you.answered, 1); // kaldığı yerden
  assert.equal(back.balls.length, 1); // ikinci bir top açılmadı
  assert.equal((await call(e, 'POST', `/api/trees/${id}/answer`, { q: 1, choice: 1 }, SELIN)).status, 409); // eski tarayıcı artık oynayamaz

  for (let q = 1; q < QUESTIONS.length; q++) await call(e, 'POST', `/api/trees/${id}/answer`, { q, choice: answers[q] }, SAFARI);
  assert.equal((await call(e, 'POST', `/api/trees/${id}/balls`, { name: 'Selin', resume: true }, AHMET)).status, 409); // bitmiş top alınamaz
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

test('hız sınırı dolunca ağaç kurulmaz', async () => {
  const e = { ...env(), TREE_LIMIT: { limit: async () => ({ success: false }) } };
  const res = await call(e, 'POST', '/api/trees', { name: 'Şura', answers });
  assert.equal(res.status, 429);
  assert.equal(e.sql.prepare('SELECT COUNT(*) AS n FROM trees').get().n, 0);
});
