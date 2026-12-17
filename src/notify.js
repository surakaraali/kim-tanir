// Yeni ağaç kurulunca sahibine (site sahibine) kısa bir e-posta. Cloudflare Email Routing'in send_email bağlantısıyla gider;
// alıcı adresi depoda görünmesin diye NOTIFY_TO gizli değişkeninde durur.
const b64 = (s) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};

export function treeMail({ from, to, name, id, total, now = new Date() }) {
  const url = `https://kimtanir.surakaraali.dev/a/${id}`;
  const when = now.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const subject = `Kim Tanır?: ${name} ağacını kurdu`;
  const text = `${name} yeni bir ağaç kurdu (${when}).\n\nAğaç: ${url}\n\nŞu ana kadar kurulan ağaç: ${total}\n`;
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

// Mail gitmezse ağaç yine kurulmuş olur; hata yalnızca loga düşer.
export async function notifyNewTree(env, db, name, id) {
  if (!env.MAILER || !env.NOTIFY_FROM || !env.NOTIFY_TO) return;
  try {
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM trees').first();
    const { EmailMessage } = await import('cloudflare:email'); // yalnızca Workers'ta var
    await env.MAILER.send(new EmailMessage(env.NOTIFY_FROM, env.NOTIFY_TO, treeMail({ from: env.NOTIFY_FROM, to: env.NOTIFY_TO, name, id, total: n })));
  } catch (e) {
    console.error('yeni ağaç maili gitmedi', e);
  }
}
