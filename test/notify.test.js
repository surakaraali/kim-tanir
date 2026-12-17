import { test } from 'node:test';
import assert from 'node:assert/strict';
import { treeMail } from '../src/notify.js';

test('yeni ağaç maili Türkçe konu ve ağaç linki taşır', () => {
  const raw = treeMail({ from: 'kimtanir@x.dev', to: 'ben@x.dev', name: 'Şura', id: 'abcd2345', total: 7, now: new Date('2026-12-17T19:30:00Z') });
  const [head, body] = raw.split('\r\n\r\n');
  const subject = Buffer.from(head.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)[1], 'base64').toString();
  const text = Buffer.from(body.replace(/\r\n/g, ''), 'base64').toString();
  assert.equal(subject, 'Kim Tanır?: Şura ağacını kurdu');
  assert.match(text, /Şura yeni bir ağaç kurdu \(17 Aralık 22:30\)/);
  assert.match(text, /https:\/\/kimtanir\.surakaraali\.dev\/a\/abcd2345/);
  assert.match(text, /kurulan ağaç: 7/);
  assert.ok(raw.split('\r\n').every((l) => l.length <= 998));
});
