// Saatte bir Cloudflare'ın ücretsiz günlük sınırlarına ne kadar yaklaşıldığına bakar; %50, %80 ve %95'i geçince
// site sahibine bir kez mail atar. Sınırlar hesap genelidir (aynı hesaptaki Dilek Galaksisi de sayılır) ve
// 00:00 UTC'de (Türkiye saatiyle 03:00) sıfırlanır. Kontrolün kendisi çalışmazsa da günde bir kez haber verir.
import { mime, sendMail } from './notify.js';

export const LIMITS = {
  requests: ['Worker isteği', 100_000],
  rowsWritten: ['Veritabanına yazılan satır', 100_000],
  rowsRead: ['Veritabanından okunan satır', 5_000_000],
};
const STEPS = [50, 80, 95];

export function usageReport(usage) {
  const rows = Object.entries(LIMITS).map(([k, [label, max]]) => {
    const used = usage[k] ?? 0;
    return { label, used, max, pct: Math.round((used / max) * 100) };
  });
  const top = Math.max(...rows.map((r) => r.pct));
  return { top, level: STEPS.filter((s) => top >= s).length, rows };
}

const QUERY = `query ($acct: String!, $day: Date!, $since: Time!) {
  viewer { accounts(filter: { accountTag: $acct }) {
    workersInvocationsAdaptive(limit: 10000, filter: { datetime_geq: $since }) { sum { requests } }
    d1AnalyticsAdaptiveGroups(limit: 10000, filter: { date_geq: $day }) { sum { rowsRead rowsWritten } }
  } }
}`;

async function fetchUsage(env, day) {
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { acct: env.CF_ACCOUNT_ID, day, since: `${day}T00:00:00Z` } }),
  });
  const data = await res.json().catch(() => null);
  const acct = data?.data?.viewer?.accounts?.[0];
  if (!acct) throw new Error(`Cloudflare cevabı (${res.status}): ${JSON.stringify(data?.errors ?? data).slice(0, 300)}`);
  const sum = (list, k) => (list ?? []).reduce((n, g) => n + (g.sum?.[k] ?? 0), 0);
  return {
    requests: sum(acct.workersInvocationsAdaptive, 'requests'),
    rowsRead: sum(acct.d1AnalyticsAdaptiveGroups, 'rowsRead'),
    rowsWritten: sum(acct.d1AnalyticsAdaptiveGroups, 'rowsWritten'),
  };
}

const n = (x) => x.toLocaleString('tr-TR');

export function usageMail({ from, to, report, now }) {
  const text = [
    "Bugünkü Cloudflare kullanımı (Türkiye saatiyle 03:00'ten beri, ücretsiz planın günlük sınırlarına göre):",
    '',
    ...report.rows.map((r) => `• ${r.label}: ${n(r.used)} / ${n(r.max)} (%${r.pct})`),
    '',
    "Herhangi biri %100'e ulaşırsa oyun gece 03:00'e kadar çalışmaz: ağaç kurulamaz, soru cevaplanamaz.",
    'Kalıcı çözüm: Cloudflare panelinde Workers & Pages → Plans → Workers Paid (aylık 5 dolar).',
    '',
  ].join('\n');
  return mime({ from, to, subject: `Kim Tanır?: Cloudflare kullanımı %${report.top} (günlük ücretsiz sınır)`, text, now });
}

// Bu gün ve bu seviye için daha önce mail gitmediyse true. Değer gün*10+seviye, böylece her yeni gün sıfırdan başlar.
async function isNew(db, key, mark) {
  const prev = await db.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first();
  return !prev || prev.value < mark;
}
const remember = (db, key, mark) =>
  db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, mark).run();

export async function checkUsage(env, { now = new Date(), send = sendMail } = {}) {
  if (!env.MAILER || !env.NOTIFY_FROM || !env.NOTIFY_TO || !env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) return;
  const day = now.toISOString().slice(0, 10);
  const today = Number(day.replaceAll('-', '')) * 10;
  let report;
  try {
    report = usageReport(await fetchUsage(env, day));
  } catch (e) {
    console.error('kullanım kontrolü çalışmadı', e);
    if (!(await isNew(env.DB, 'usage_error', today))) return;
    const text = `Saatlik Cloudflare kullanım kontrolü çalışmadı, sınıra yaklaşılırsa uyarı gelmeyebilir.\n\n${e.message}\n`;
    await send(env, mime({ from: env.NOTIFY_FROM, to: env.NOTIFY_TO, subject: 'Kim Tanır?: kullanım kontrolü çalışmadı', text, now }));
    return remember(env.DB, 'usage_error', today);
  }
  console.log('kullanım', JSON.stringify(report.rows.map((r) => [r.label, r.used, r.pct])));
  if (!report.level || !(await isNew(env.DB, 'usage_alert', today + report.level))) return;
  await send(env, usageMail({ from: env.NOTIFY_FROM, to: env.NOTIFY_TO, report, now }));
  await remember(env.DB, 'usage_alert', today + report.level);
}
