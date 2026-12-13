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

test('tam oyun: puanlar, gizli cevap, bitiş', () => {
  const g = G.newGame('h', 'Şura', G.parseQuestions(qs));
  assert.equal(G.start(g), 'En az bir oyuncu gerekli.');
  assert.equal(G.join(g, 'a', 'Ali'), null);
  assert.equal(G.join(g, 'b', 'ali'), 'Bu isim alınmış, başka bir isim dene.');
  assert.equal(G.join(g, 'b', 'Ece'), null);
  assert.equal(G.start(g), null);

  assert.equal(G.view(g, 'a', ['a', 'b']).answer, undefined); // cevap sızmıyor
  assert.equal(G.pick(g, 'a', 1, ['a', 'b']), false);
  assert.equal(G.pick(g, 'a', 0, ['a', 'b']), false); // ikinci seçim sayılmaz
  assert.equal(G.pick(g, 'b', 0, ['a', 'b']), true); // herkes cevapladı
  G.reveal(g);
  const v = G.view(g, 'h', ['a', 'b']);
  assert.deepEqual(v.picks, [['Ece'], ['Ali']]);
  assert.equal(g.players.a.score, 1);

  G.next(g);
  G.pick(g, 'b', 0, ['a', 'b']);
  G.reveal(g);
  G.next(g);
  assert.equal(g.phase, 'end');
  assert.deepEqual(G.view(g, 'h', []).players.map((p) => [p.name, p.score]), [['Ali', 1], ['Ece', 1]]);
});
