import { test } from 'node:test';
import assert from 'node:assert/strict';
import { batchMail, takeBatch, BATCH } from '../src/notify.js';
import { env } from './fake-d1.js';

const decode = (raw) => {
  const [head, body] = raw.split('\r\n\r\n');
  return {
    subject: Buffer.from(head.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)[1], 'base64').toString(),
    text: Buffer.from(body.replace(/\r\n/g, ''), 'base64').toString(),
  };
};

test('toplu mail isimleri ve linkleri taşır', () => {
  const trees = ['Şura', 'Ece', 'Mert', 'Can', 'Su'].map((name, i) => ({ id: `abcd234${i}`, name, created_at: Date.parse('2026-12-17T19:30:00Z') }));
  const raw = batchMail({ from: 'kimtanir@x.dev', to: 'ben@x.dev', trees, total: 130 });
  const { subject, text } = decode(raw);
  assert.equal(subject, 'Kim Tanır?: 5 yeni ağaç (Şura, Ece, Mert ve 2 kişi daha)');
  assert.match(text, /^5 kişi ağacını kurdu:/);
  assert.match(text, /• Ece \(17 Aralık 22:30\)\n {2}https:\/\/kimtanir\.surakaraali\.dev\/a\/abcd2341/);
  assert.match(text, /kurulan ağaç: 130/);
  assert.ok(raw.split('\r\n').every((l) => l.length <= 998));
});

test('her BATCH ağaçta bir grup çıkar, aynı grup iki kez alınmaz', async () => {
  const e = env();
  const add = (i) => e.sql.prepare('INSERT INTO trees (id, owner_name, answers, created_at) VALUES (?, ?, ?, ?)').run(`t000000${i}`, `Kişi ${i}`, '[]', i);
  for (let i = 0; i < BATCH - 1; i++) add(i);
  assert.equal(await takeBatch(e.DB), null);
  add(BATCH - 1);
  const [a, b] = await Promise.all([takeBatch(e.DB), takeBatch(e.DB)]);
  const got = [a, b].filter(Boolean);
  assert.equal(got.length, 1);
  assert.deepEqual(got[0].trees.map((t) => t.name), Array.from({ length: BATCH }, (_, i) => `Kişi ${i}`));
  assert.equal(await takeBatch(e.DB), null);
});
