// Her 30 yeni ağaçta site sahibine tek bir e-posta: türüne göre gruplu, kimler kurdu, linkleri. Cloudflare Email Routing'in send_email bağlantısıyla gider;
// alıcı adresi depoda görünmesin diye NOTIFY_TO gizli değişkeninde durur.
export const BATCH = 30;

const b64 = (s) => {
  let bin = '';
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
  return btoa(bin);
};
const trTime = (ms) => new Date(ms).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Ham e-posta (MIME): Türkçe karakterler bozulmasın diye başlık ve gövde UTF-8 + base64.
export function mime({ from, to, subject, text, now = new Date() }) {
  return [
    `From: =?UTF-8?B?${b64('Kim Tanır?')}?= <${from}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    `Date: ${now.toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${from.split('@')[1]}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text).replace(/.{1,76}/g, '$&\r\n').trimEnd(),
    '',
  ].join('\r\n');
}

export async function sendMail(env, raw) {
  const { EmailMessage } = await import('cloudflare:email'); // yalnızca Workers'ta var
  await env.MAILER.send(new EmailMessage(env.NOTIFY_FROM, env.NOTIFY_TO, raw));
}

const GROUPS = [['friends', 'Arkadaşlar', 'arkadaş'], ['love', 'Sevgili / flört', 'sevgili'], ['family', 'Aile', 'aile']];

// totals: şimdiye kadarki ağaçlar, [{ kind, n }].
export function batchMail({ from, to, trees, totals, now = new Date() }) {
  const groups = GROUPS.map(([kind, title, short]) => ({ title, short, trees: trees.filter((t) => t.kind === kind), total: totals.find((t) => t.kind === kind)?.n ?? 0 }));
  const subject = `Kim Tanır?: ${trees.length} yeni ağaç (${groups.filter((g) => g.trees.length).map((g) => `${g.trees.length} ${g.short}`).join(', ')})`;
  const text = [
    `${trees.length} kişi ağacını kurdu.`,
    '',
    ...groups.filter((g) => g.trees.length).flatMap((g) => [
      `${g.title.toLocaleUpperCase('tr')} (${g.trees.length})`,
      ...g.trees.map((t) => `• ${t.name} (${trTime(t.created_at)})\n  https://kimtanir.surakaraali.dev/a/${t.id}`),
      '',
    ]),
    `Şu ana kadar kurulan ağaç: ${groups.reduce((sum, g) => sum + g.total, 0)}`,
    ...groups.map((g) => `• ${g.title}: ${g.total}`),
    '',
  ].join('\n');
  return mime({ from, to, subject, text, now });
}

// Son mailden beri BATCH kadar ağaç biriktiyse onları işaretleyip döndürür. İşaretçi "eski değer hâlâ buysa" koşuluyla
// ilerlediği için aynı anda kurulan iki ağaç aynı grubu iki kez maillemez.
export async function takeBatch(db) {
  const mark = await db.prepare("SELECT value FROM meta WHERE key = 'notified_tree'").first();
  if (!mark) return null;
  const { results } = await db.prepare('SELECT rowid AS r, id, owner_name AS name, kind, created_at FROM trees WHERE rowid > ? ORDER BY rowid LIMIT ?')
    .bind(mark.value, BATCH).all();
  if (results.length < BATCH) return null;
  const last = results[BATCH - 1].r;
  const won = await db.prepare("UPDATE meta SET value = ? WHERE key = 'notified_tree' AND value = ?").bind(last, mark.value).run();
  return won.meta.changes ? { trees: results, from: mark.value, last } : null;
}

// Mail gitmezse ağaç yine kurulmuş olur; işaretçi geri alınır, grup bir sonraki ağaçta yeniden denenir.
export async function notifyNewTree(env, db) {
  if (!env.MAILER || !env.NOTIFY_FROM || !env.NOTIFY_TO) return;
  const batch = await takeBatch(db);
  if (!batch) return;
  try {
    const { results: totals } = await db.prepare('SELECT kind, COUNT(*) AS n FROM trees GROUP BY kind').all();
    await sendMail(env, batchMail({ from: env.NOTIFY_FROM, to: env.NOTIFY_TO, trees: batch.trees, totals }));
  } catch (e) {
    console.error('toplu ağaç maili gitmedi', e);
    await db.prepare("UPDATE meta SET value = ? WHERE key = 'notified_tree' AND value = ?").bind(batch.from, batch.last).run();
  }
}
