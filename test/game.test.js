import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/game.js';

const qs = [
  { q: 'En sevdiğim mevsim?', options: ['Yaz', 'Kış'], answer: 1 },
  { q: 'Kedi mi köpek mi?', options: ['Kedi', 'Köpek', 'İkisi de'], answer: 0 },
];

test('soru doğrulama hatalıları reddeder', () => {
  assert.ok(G.parseQuestions(qs));
  assert.equal(G.parseQuestions([]), null);
  assert.equal(G.parseQuestions([{ q: 'x', options: ['a'], answer: 0 }]), null);
  assert.equal(G.parseQuestions([{ q: 'x', options: ['a', 'b'], answer: 2 }]), null);
});

test('aynı metinli şıklar reddedilir', () => {
  assert.equal(G.parseQuestions([{ q: 'x', options: ['Evet', 'evet'], answer: 1 }]), null);
});

test('bağlı olmayan oyuncunun adıyla dönen kişi puanını devralır', () => {
  const g = G.newGame('h', 'Şura', G.parseQuestions(qs));
  G.join(g, 'eski', 'Işıl', ['eski']);
  g.players.eski.score = 2;
  assert.equal(G.join(g, 'yeni', 'ışıl', ['eski']), 'Bu isim alınmış, başka bir isim dene.');
  assert.equal(G.join(g, 'yeni', 'Işıl', []), null);
  assert.deepEqual(Object.keys(g.players), ['yeni']);
  assert.equal(g.players.yeni.score, 2);
});

test('tam oyun: puanlar, gizli cevap, bitiş', () => {
  const g = G.newGame('h', 'Şura', G.parseQuestions(qs));
  assert.equal(G.start(g), 'En az bir oyuncu gerekli.');
  assert.equal(G.join(g, 'a', 'Ali', []), null);
  assert.equal(G.join(g, 'b', 'ali', ['a']), 'Bu isim alınmış, başka bir isim dene.');
  assert.equal(G.join(g, 'b', 'Ece', ['a']), null);
  assert.notEqual(g.players.a.color, g.players.b.color);
  assert.equal(G.start(g), null);

  const on = ['a', 'b'];
  assert.equal(G.view(g, 'a', on).answer, undefined); // cevap sızmıyor
  G.pick(g, 'a', 1);
  G.pick(g, 'a', 0); // ikinci seçim sayılmaz
  assert.equal(G.allPicked(g, on), false);
  G.pick(g, 'b', 0);
  assert.equal(G.allPicked(g, on), true);
  G.reveal(g);
  const v = G.view(g, 'h', on);
  assert.deepEqual(v.picks, [['Ece'], ['Ali']]);
  assert.equal(g.players.a.score, 1);

  G.next(g);
  G.pick(g, 'b', 0);
  G.reveal(g);
  G.next(g);
  assert.equal(g.phase, 'end');
  assert.deepEqual(G.view(g, 'h', []).players.map((p) => [p.name, p.score]), [['Ali', 1], ['Ece', 1]]);
});
