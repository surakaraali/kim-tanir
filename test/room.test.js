import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../src/index.js';

const questions = [{ q: 'Kedi mi köpek mi?', options: ['Kedi', 'Köpek'], answer: 0 }];
const socket = () => ({ got: [], send(m) { this.got.push(JSON.parse(m)); } });
const say = (room, ws, msg) => room.onMessage(ws, JSON.stringify(msg));

test('yalnızca ev sahibi oyunu yönetir, oda ele geçirilemez', () => {
  const room = new Room();
  const host = socket(), ali = socket(), intruder = socket();
  say(room, host, { t: 'host', id: 'h', name: 'Şura', questions });
  say(room, ali, { t: 'join', id: 'a', name: 'Ali' });

  say(room, ali, { t: 'start', id: 'a' });
  assert.equal(room.game.phase, 'lobby');

  say(room, intruder, { t: 'host', id: 'x', name: 'Kötü', questions });
  assert.equal(intruder.got.at(-1).t, 'error');
  assert.equal(room.game.hostId, 'h');

  say(room, host, { t: 'start', id: 'h' });
  say(room, ali, { t: 'pick', id: 'a', choice: 0 });
  assert.equal(room.game.phase, 'reveal'); // tek oyuncu cevapladı, kendiliğinden açıklandı
  say(room, ali, { t: 'next', id: 'a' });
  assert.equal(room.game.phase, 'reveal');
});

test('biri çıkınca kalanların hepsi cevapladıysa cevap açıklanır', () => {
  const room = new Room();
  const host = socket(), ali = socket(), ece = socket();
  say(room, host, { t: 'host', id: 'h', name: 'Şura', questions });
  say(room, ali, { t: 'join', id: 'a', name: 'Ali' });
  say(room, ece, { t: 'join', id: 'e', name: 'Ece' });
  say(room, host, { t: 'start', id: 'h' });
  say(room, ali, { t: 'pick', id: 'a', choice: 0 });
  assert.equal(room.game.phase, 'question');
  room.drop(ece);
  assert.equal(room.game.phase, 'reveal');
});
