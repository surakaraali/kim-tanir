import { test } from 'node:test';
import assert from 'node:assert/strict';
import { usageReport, checkUsage } from '../src/usage.js';
import { env } from './fake-d1.js';

const decode = (raw) => {
  const [head, body] = raw.split('\r\n\r\n');
  return {
    subject: Buffer.from(head.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)[1], 'base64').toString(),
    text: Buffer.from(body.replace(/\r\n/g, ''), 'base64').toString(),
  };
};

test('seviye en çok dolan sınıra göre hesaplanır', () => {
  assert.equal(usageReport({ requests: 10_000, rowsWritten: 5_000, rowsRead: 40_000 }).level, 0);
  assert.equal(usageReport({ requests: 10_000, rowsWritten: 52_000, rowsRead: 0 }).level, 1);
  assert.equal(usageReport({ requests: 81_000, rowsWritten: 0, rowsRead: 0 }).level, 2);
  assert.equal(usageReport({ requests: 0, rowsWritten: 0, rowsRead: 4_900_000 }).level, 3);
});

// Cloudflare'ın cevabını taklit eder; kullanım her çağrıda değiştirilebilir.
function setup(usage) {
  const e = { ...env(), MAILER: {}, NOTIFY_FROM: 'kimtanir@x.dev', NOTIFY_TO: 'ben@x.dev', CF_API_TOKEN: 't', CF_ACCOUNT_ID: 'a' };
  const sent = [];
  globalThis.fetch = async () => new Response(JSON.stringify(usage.ok === false ? { errors: [{ message: 'Authentication error' }] } : {
    data: { viewer: { accounts: [{
      workersInvocationsAdaptive: [{ sum: { requests: usage.requests } }],
      d1AnalyticsAdaptiveGroups: [{ sum: { rowsRead: 1000, rowsWritten: usage.rowsWritten } }, { sum: { rowsRead: 0, rowsWritten: 0 } }],
    }] } },
  }));
  const run = (now) => checkUsage(e, { now: new Date(now), send: async (_, raw) => sent.push(decode(raw)) });
  return { usage, sent, run };
}

test('her seviyede günde bir mail, ertesi gün yeniden', async () => {
  const s = setup({ requests: 20_000, rowsWritten: 52_000 });
  await s.run('2026-12-18T10:00:00Z');
  await s.run('2026-12-18T11:00:00Z'); // aynı seviye: tekrar gelmez
  assert.equal(s.sent.length, 1);
  assert.equal(s.sent[0].subject, 'Kim Tanır?: Cloudflare kullanımı %52 (günlük ücretsiz sınır)');
  assert.match(s.sent[0].text, /Veritabanına yazılan satır: 52\.000 \/ 100\.000 \(%52\)/);
  s.usage.rowsWritten = 83_000;
  await s.run('2026-12-18T12:00:00Z'); // %80'i geçti
  assert.equal(s.sent.length, 2);
  s.usage.rowsWritten = 51_000;
  await s.run('2026-12-19T12:00:00Z'); // yeni gün
  assert.equal(s.sent.length, 3);
});

test('kontrol çalışmazsa günde bir kez haber verir', async () => {
  const s = setup({ ok: false });
  await s.run('2026-12-18T10:00:00Z');
  await s.run('2026-12-18T11:00:00Z');
  assert.equal(s.sent.length, 1);
  assert.equal(s.sent[0].subject, 'Kim Tanır?: kullanım kontrolü çalışmadı');
  assert.match(s.sent[0].text, /Authentication error/);
});
