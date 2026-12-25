import { SETS } from '/questions.js';
import { L, TR, LANG, NAME, setLang, serverError } from '/i18n.js';
import { createScene, BALL_COLORS, H } from '/tree.js';
import { buddy, say } from '/snowman.js';
import { pic, KIND_PICS } from '/pics.js';
import { sfx, toggleSound, soundOn } from '/sound.js';

const orb = (n, small = false) => `<span class="orb${small ? ' small' : ''}" style="--c:${BALL_COLORS[n % BALL_COLORS.length]}" aria-hidden="true"></span>`;

const questionsOf = (kind) => SETS[kind][TR ? 'tr' : 'en'];
// Ağaç kimin için: who/to cümle içinde geçer ("Linki sevdiğine gönder").
const KINDS = {
  friends: { label: L('Arkadaşlarım', 'My friends'), note: L('Kahve mi çay mı, geç mi erken mi', 'Tea or coffee, early or late'), who: L('arkadaşların', 'your friends'), to: L('arkadaşlarına', 'your friends') },
  love: { label: L('Sevgilim / flörtüm', 'My partner / crush'), note: L('Küsünce, kıskanınca, ilk buluşmada', 'Jealousy, first dates, making up'), who: L('sevdiğin', 'your favourite person'), to: L('sevdiğine', 'your favourite person') },
  family: { label: L('Ailem', 'My family'), note: L('Bayram sabahı, bulaşık sırası, tombala', 'Holiday mornings, dishes, bingo'), who: L('ailen', 'your family'), to: L('ailene', 'your family') },
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
document.documentElement.lang = LANG;
document.title = NAME;
const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const token = (localStorage.kimTanirToken ??= crypto.randomUUID()); // bu tarayıcının topu
const owned = () => JSON.parse(localStorage.kimTanirOwned || '[]');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const initial = (name) => ([...String(name).trim()][0] ?? '').toLocaleUpperCase('tr');
// Büyük cam top: davet ekranında arkadaşın asacağı top, harfi yazdıkça değişir.
const bauble = (n, name = '') => `<div class="bauble" style="--c:${BALL_COLORS[n % BALL_COLORS.length]}" aria-hidden="true"><span class="glass"><b>${esc(initial(name))}</b></span></div>`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const GAME_VIEW = 330; // oyun sırasında kameranın gösterdiği yükseklik
let poll = null;


const soundBtn = document.getElementById('sound');
const paintSound = () => {
  soundBtn.classList.toggle('off', !soundOn());
  soundBtn.setAttribute('aria-label', soundOn() ? L('Sesi kapat', 'Mute') : L('Sesi aç', 'Unmute'));
};
soundBtn.onclick = () => { toggleSound(); paintSound(); };
paintSound();

function toast(text, ms = 2600) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.hidden = true), ms);
}

async function api(method, path, body, headers = {}) {
  let res;
  try {
    res = await fetch(path, { method, headers: { 'Content-Type': 'application/json', 'X-Token': token, ...headers }, body: body && JSON.stringify(body) });
  } catch {
    throw Object.assign(new Error(L('Bağlantı yok gibi, internetini kontrol edip tekrar dene', 'No connection, check your internet and try again')), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(serverError(data.error)), { status: res.status, code: data.code });
  return data;
}

// Cevaplar 5'erli gruplarla gider; henüz gitmeyenler burada bekler ki sayfa kapanırsa kaybolmasın.
const waitingKey = (id) => `kimTanirWaiting:${id}`;
async function sendAnswers(id, group) {
  try {
    const r = await api('POST', `/api/trees/${id}/answer`, group);
    localStorage.removeItem(waitingKey(id));
    return r;
  } catch (e) {
    if ([400, 404, 409].includes(e.status)) localStorage.removeItem(waitingKey(id)); // zaten kayıtlı ya da başka tarayıcıda ilerlemiş
    throw e;
  }
}

async function share(id, text, btn) {
  const url = `${location.origin}${TR ? '' : '/en'}/a/${id}`; // İngilizce linkin önizlemesi de İngilizce olsun
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
  } catch {
    return toast(url, 6000); // pano kapalıysa (bazı uygulama içi tarayıcılar) link elle kopyalansın
  }
  btn.dataset.label ??= btn.textContent; // iki hızlı tıklamada asıl yazı kaybolmasın
  btn.textContent = L('Kopyalandı', 'Copied');
  toast(L('Link kopyalandı, istediğin yere yapıştır', 'Link copied, paste it anywhere'));
  clearTimeout(btn.t);
  btn.t = setTimeout(() => (btn.textContent = btn.dataset.label), 2000);
}

function go(path) {
  history.pushState(null, '', path);
  route();
}
addEventListener('popstate', route);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-go]');
  if (a) { e.preventDefault(); go(a.getAttribute('href')); }
});

function route() {
  langBtn.hidden = false;
  clearInterval(poll);
  scrollTo(0, 0);
  // Yarım ya da büyük harfe dönmüş bir ağaç linki ana sayfayı değil "bulunamadı"yı göstersin.
  const m = location.pathname.match(/^\/a\/([^/]+)\/?$/);
  if (m) return treePage(encodeURIComponent(m[1].toLowerCase()));
  if (location.pathname === '/kur') return setupPage();
  homePage();
}

// Gökyüzü boyunca, başlıktan kar zeminine kadar yağan kar: 40 tane, her biri farklı boy, hız ve rüzgârla.
const flurry = `<div class="flurry" aria-hidden="true">${Array.from({ length: 40 }, () => {
  const r = Math.random;
  return `<i style="--l:${(r() * 100).toFixed(1)}%;--s:${(2 + r() * 3).toFixed(1)}px;--o:${(0.7 + r() * 0.3).toFixed(2)};--t:${(7 + r() * 7).toFixed(1)}s;--d:${(-r() * 14).toFixed(1)}s;--x:${((r() - 0.5) * 80).toFixed(0)}px"></i>`;
}).join('')}</div>`;
const sceneHtml = (cls = '') => `<div class="scene ${cls}"><svg role="img" aria-label="${L('Yılbaşı ağacı', 'New Year tree')}"></svg></div>`;
const levelText = (b) => (b.level ? L(`${b.level}. kat`, `Level ${b.level}`) : L('Yerde', 'On the ground'));
// Alt satır: iletişim, gizlilik ve öteki dile geçiş.
const foot = () => `<p class="foot">${L('Öneri ve şikayetler için', 'Ideas or complaints:')} <a href="mailto:iletisim@surakaraali.dev?subject=Kim%20Tan%C4%B1r%3F">iletisim@surakaraali.dev</a><br><a href="${L('/gizlilik', '/privacy')}">${L('Gizlilik', 'Privacy')}</a></p>`;
const langBtn = document.getElementById('lang');
langBtn.querySelector(`[lang=${LANG}]`).classList.add('on');
langBtn.setAttribute('aria-label', L('Dil: Türkçe. İngilizceye geç', 'Language: English. Switch to Turkish'));
langBtn.onclick = () => setLang(TR ? 'en' : 'tr');

function mountScene(getBalls, kind) {
  return createScene(app.querySelector('.scene svg'), {
    hearts: kind === 'love',
    onTap: (n) => {
      const b = getBalls().find((x) => x.n === n);
      if (b) toast(`${b.name}: ${b.level ? levelText(b) : L('henüz ağaca çıkamadı', 'not on the tree yet')}`);
    },
  });
}

/* ---------- Ana sayfa ---------- */

function homePage() {
  const mine = owned();
  app.innerHTML = `
    <div class="sky"><h1>${NAME}</h1>${sceneHtml()}${flurry}</div>
    ${buddy(L('Selam, ben Kartopu. Sen 20 soruyu kendin için cevapla, linki sevdiklerine at. Seni bildikçe topları ağacın tepesine tırmanır.', "Hi, I'm Snowball. Answer 20 questions about yourself and send the link to people you love. The better they know you, the higher their ornaments climb."))}
    <a class="button primary" href="/kur" data-go>${L('Ağacımı kur', 'Make my tree')}</a>
    ${mine.length ? `<div class="owned"><p class="muted">${L('Kurduğun ağaçlar', 'Trees you made')}</p>${mine.map((t) => `<a href="/a/${t.id}" data-go>${esc(t.name)}${KINDS[t.kind] ? ` · ${KINDS[t.kind].label}` : ''}<span>${L('Ağacı aç', 'Open the tree')}</span></a>`).join('')}</div>` : ''}
    ${foot()}`;
  // Tanıtım: toplar sırayla dallarına tırmanır, süzülen topu da çocuklar 8. kata asar.
  const levels = [10, 7, 3, 5, 0, 6, 2, 9, 4];
  const demo = ['Ahmet', 'Selin', 'Can', 'Zeynep', 'Mert', 'Ece', 'Ada', 'Kerem', 'Lale'].map((name, n) => ({ n, name, level: 0 }));
  demo.push({ n: 9, name: 'Deniz', level: 0, float: true });
  const scene = mountScene(() => demo);
  scene.update(demo);
  setTimeout(() => {
    demo.forEach((b, n) => { b.level = n === 9 ? 8 : levels[n]; scene.position(n).g.style.transitionDelay = `${n * 140}ms`; });
    scene.update(demo);
  }, 700);
  setTimeout(() => scene.ceremony(demo.map((b) => ({ ...b, float: false })), 9), 3200);
}

/* ---------- Ağaç kurma: kimin için + ad + 20 soru ---------- */

const SETUP_LINES = L(['Bunu bilen çıkar mı acaba', 'Hmm, ben de merak ettim', 'Bu kolay gibi ama değil', 'Bunu en yakınların bilir', 'Not alıyorum', 'Bu soru ayırt eder', 'İlginç bir seçim olacak', 'Kimse tahmin edemeyecek bence'],
  ['Will anyone get this one?', "Hmm, now I'm curious too", "Looks easy, but it isn't", 'Only the closest ones will know', 'Taking notes', 'This one sorts them out', 'Interesting choice coming up', 'Nobody will guess this, I bet']);
const loadDraft = () => JSON.parse(localStorage.kimTanirDraft || 'null') ?? { name: '', answers: [], step: 0 };
const saveDraft = (d) => (localStorage.kimTanirDraft = JSON.stringify(d));

function kindPage(d) {
  app.innerHTML = `
    <a class="button ghost back" href="/" data-go>${L('← Vazgeç', '← Cancel')}</a>
    <h1 class="section">${L('Bu ağaç kimin için?', 'Who is this tree for?')}</h1>
    ${buddy(L('Sorular buna göre değişecek', 'The questions depend on this'), 'idle', 'small')}
    <div class="kinds">${Object.entries(KINDS).map(([k, v]) => `<button data-kind="${k}">${KIND_PICS[k]}<span><b>${v.label}</b>${v.note}</span></button>`).join('')}</div>`;
  app.querySelector('.kinds').onclick = (e) => {
    const kind = e.target.closest('button')?.dataset.kind;
    if (!kind) return;
    sfx.tap();
    if (d.kind !== kind) d.answers = []; // başka türün cevapları bu sorulara uymaz
    d.kind = kind;
    saveDraft(d);
    setupPage();
  };
}

function setupPage() {
  const d = loadDraft();
  if (d.step > 0) d.kind ??= 'friends'; // türler gelmeden önce yarım kalan ağaç
  const asked = new URLSearchParams(location.search).get('k'); // "sıra sende" düğmesi türü seçili getirir
  if (asked) {
    history.replaceState(null, '', location.pathname);
    if (Object.keys(KINDS).includes(asked) && d.kind !== asked) { // başka türden yarım kalan ağaç varsa onun sorularıyla sürmesin
      Object.assign(d, { kind: asked, answers: [], step: 0 });
      saveDraft(d);
    }
  }
  if (!d.kind) return kindPage(d);
  const { who } = KINDS[d.kind];
  if (d.step === 0) {
    app.innerHTML = `
      <button class="ghost back" id="back">${L('← Geri', '← Back')}</button>
      <h1 class="section">${L('Adın ne?', "What's your name?")}</h1>
      ${buddy(L(`Ağacının tepesinde ${who} bu adı görecek. Sonra 20 soruyu kendin için cevaplayacaksın.`, `${cap(who)} will see this name at the top of your tree. Then you answer 20 questions about yourself.`))}
      <form id="f">
        <label for="name">${L('Adın', 'Your name')}</label>
        <input id="name" type="text" maxlength="20" autocomplete="given-name" value="${esc(d.name)}" required>
        <button class="primary">${L('Sorulara geç', 'Go to the questions')}</button>
      </form>`;
    app.querySelector('#back').onclick = () => kindPage(d);
    app.querySelector('#f').onsubmit = (e) => {
      e.preventDefault();
      d.name = app.querySelector('#name').value.trim();
      if (!d.name) return toast(L('Adını yaz', 'Write your name'));
      d.step = 1;
      saveDraft(d);
      setupPage();
    };
    return;
  }
  const QUESTIONS = questionsOf(d.kind);
  const i = d.step - 1;
  const q = QUESTIONS[i];
  const line = i === 0 ? [L(`Dürüst cevapla, ${who} bunu tahmin edecek`, `Answer honestly, ${who} will guess these`), 'happy']
    : i === 9 ? [L('Yarıladık bile', 'Halfway there already'), 'happy']
    : i === QUESTIONS.length - 1 ? [L('Son soru, sonra ağacın hazır', 'Last one, then your tree is ready'), 'wow']
    : [SETUP_LINES[i % SETUP_LINES.length], 'idle'];
  app.innerHTML = `<div class="setup">
    <div class="step"><button class="ghost back" id="back">${L('← Geri', '← Back')}</button><span>${d.step} / ${QUESTIONS.length}</span></div>
    <div class="progress"><span style="transform:scaleX(${i / QUESTIONS.length})"></span></div>
    ${buddy(line[0], line[1], 'small')}
    <div class="qcard">
      <p class="card-meta">${L('Kendi cevabını seç', 'Pick your own answer')}</p>
      <h2>${esc(q.q)}</h2>
      <div class="options">${q.options.map((o, c) => `<button class="opt ${d.answers[i] === c ? 'chosen' : ''}" data-c="${c}">${pic(d.kind, i, c)}<span>${esc(o)}</span></button>`).join('')}</div>
    </div></div>`;
  app.querySelector('#back').onclick = () => { d.step--; saveDraft(d); setupPage(); };
  const opts = app.querySelector('.options');
  opts.onclick = (e) => {
    const b = e.target.closest('.opt');
    if (!b || opts.dataset.busy) return;
    opts.dataset.busy = 1;
    opts.querySelector('.chosen')?.classList.remove('chosen');
    b.classList.add('chosen');
    sfx.tap();
    d.answers[i] = Number(b.dataset.c);
    if (d.step < QUESTIONS.length) d.step++;
    saveDraft(d);
    setTimeout(() => (i + 1 < QUESTIONS.length ? setupPage() : createTree(d)), 260);
  };
}

async function createTree(d) {
  app.innerHTML = `<p class="loading">${L('Ağacın süsleniyor…', 'Decorating your tree…')}</p>`;
  try {
    const { id, ownerKey } = await api('POST', '/api/trees', { name: d.name, answers: d.answers, kind: d.kind });
    localStorage.kimTanirOwned = JSON.stringify([{ id, name: d.name, kind: d.kind, ownerKey }, ...owned()]);
    localStorage.removeItem('kimTanirDraft');
    sessionStorage.kimTanirNew = id;
    history.replaceState(null, '', `/a/${id}`); // geri tuşu boş bir kurulum sayfasına değil, ana sayfaya dönsün
    route();
  } catch (e) {
    toast(e.message);
    setupPage();
  }
}

/* ---------- Ağaç sayfası ---------- */

function ranks(balls, total) {
  if (!balls.length) return '';
  const list = [...balls].sort((a, b) => b.level - a.level || b.answered - a.answered || a.n - b.n);
  return `<section class="section"><h2>${L('Ağaçtakiler', 'On the tree')}</h2><ol class="ranks">${list.map((b) => `
    <li class="${b.you ? 'you' : ''}">
      ${orb(b.n)}
      <span class="name">${esc(b.name)}${b.you ? L(' (sen)', ' (you)') : ''}</span>
      <span class="lvl ${b.done ? '' : 'playing'}">${b.done ? levelText(b) : `${b.answered}/${total} ${L('soru', 'questions')}, ${levelText(b)}`}</span>
    </li>`).join('')}</ol></section>`;
}

// Soru soru kim ne dedi: en çok yanılınan sorular en üstte, ilk 5'i açık.
function statsHtml(data, QUESTIONS, ownerName, isOwner, yourN) {
  const rows = data.questions
    .map((r, i) => ({ ...r, i, total: r.counts.reduce((a, b) => a + b, 0) }))
    .filter((r) => r.total > 0)
    .sort((a, b) => a.counts[a.answer] / a.total - b.counts[b.answer] / b.total || a.i - b.i);
  if (!rows.length) return '';
  const items = rows.map((r, k) => {
    const q = QUESTIONS[r.i];
    const pct = (c) => Math.round((r.counts[c] / r.total) * 100);
    const opts = q.options.map((o, c) => `
      <div class="poll ${c === r.answer ? 'right' : ''}">
        <span class="pl">${esc(o)}${c === r.answer ? ' ✓' : ''}${r.yours === c ? `${orb(yourN, true)}<span class="sr">${L(', senin cevabın', ', your answer')}</span>` : ''}</span>
        <span class="pb"><span style="width:${pct(c)}%"></span></span>
        <span class="pp">${L(`%${pct(c)}`, `${pct(c)}%`)}</span>
      </div>`).join('');
    return `<li${k >= 5 ? ' class="more" hidden' : ''}><p class="sq">${esc(q.q)}</p>${opts}<p class="sn">${L(`${r.total} kişiden ${r.counts[r.answer]} kişi bildi`, `${r.counts[r.answer]} of ${r.total} got it right`)}</p></li>`;
  }).join('');
  return `<section class="section">
    <h2>${isOwner ? L('Seni en az tanıdıkları sorular', 'Where they know you least') : L('Herkes ne dedi?', 'What did everyone say?')}</h2>
    <p class="note">${L('En çok yanılınan sorular en üstte.', 'Most missed questions first.')} ${isOwner ? L('✓ işaretli olan senin cevabın.', '✓ marks your answer.') : L(`✓ ${esc(ownerName)} böyle cevapladı, ${orb(yourN, true)} senin seçimin.`, `✓ is how ${esc(ownerName)} answered, ${orb(yourN, true)} is your pick.`)}</p>
    <ol class="stats">${items}</ol>
    ${rows.length > 5 ? `<button class="ghost" id="more">${L('Tüm soruları göster', 'Show all questions')}</button>` : ''}</section>`;
}

const VERDICTS = { // tepe, orta, alt katlar ve yerde kalan için söz; 7-9. katlar her türde aynı
  love: L(['Tepeye çıktın, kalbini ezbere biliyorsun.', 'Fena değil, birkaç buluşma daha lazım.', 'Biraz tanıyorsun. Daha uzun konuşmanız lazım.', 'Ağaca çıkamadın… Güzel bir buluşma bunu telafi eder.'],
    ['You reached the top, you know this heart by heart.', 'Not bad, a few more dates should do it.', 'You know them a little. Time for longer talks.', "You didn't make it onto the tree… a nice date will make up for it."]),
  family: L(['Tepeye çıktın, senden hiçbir şey saklanmaz.', 'Fena değil ama uzun bir aile kahvaltısı şart.', 'Biraz tanıyorsun. Aynı evde miydiniz siz?', 'Ağaca çıkamadın… Bu akşam çaylar senden.'],
    ['You reached the top, nothing gets past you.', 'Not bad, but a long family breakfast is in order.', 'You know them a little. Same house, really?', "You didn't make it onto the tree… tea is on you tonight."]),
};
const verdict = (level, kind) =>
  VERDICTS[kind] && (level === 10 || level < 7) ? VERDICTS[kind][level === 10 ? 0 : level >= 4 ? 1 : level >= 1 ? 2 : 3]
  : level === 10 ? L('Tepeye çıktın, ruh ikizi gibisiniz.', 'You reached the top, you two are soulmates.')
  : level >= 7 ? L('Çok iyi tanıyorsun, tepeye az kaldı.', 'You know them really well, almost at the top.')
  : level >= 4 ? L('Fena değil ama daha çok kahve içmeniz lazım.', 'Not bad, but you two need more coffee together.')
  : level >= 1 ? L('Biraz tanıyorsun. Biraz.', 'You know them a little. A little.')
  : L('Ağaca çıkamadın… Bu ilişkinin bir sohbete ihtiyacı var.', "You didn't make it onto the tree… this friendship needs a chat.");

async function treePage(id) {
  langBtn.hidden = false;
  app.innerHTML = `<p class="loading">${L('Ağaç yükleniyor…', 'Loading the tree…')}</p>`;
  // Sahibin anahtarı gönderilirse soru soru karşılaştırma da ağaçla aynı cevapta gelir.
  const ownerKey = owned().find((t) => t.id === id)?.ownerKey;
  const load = () => api('GET', `/api/trees/${id}`, null, ownerKey ? { 'X-Owner': ownerKey } : {});
  let tree;
  try {
    const waiting = localStorage.getItem(waitingKey(id)); // oyun yarıda kaldıysa önce bekleyen cevaplar kaydedilir
    if (waiting) await sendAnswers(id, JSON.parse(waiting)).catch((e) => { if (!e.status) throw e; });
    tree = await load();
  } catch (e) {
    app.innerHTML = e.status === 404
      ? `<h1 class="section">${L('Bu ağaç bulunamadı', 'This tree was not found')}</h1><p class="lead">${L('Link eksik ya da yanlış olabilir', 'The link may be incomplete or wrong')}</p><a class="button primary" href="/" data-go>${L('Ana sayfaya dön', 'Back to the home page')}</a>`
      : `<h1 class="section">${L('Ağaç açılamadı', 'Could not open the tree')}</h1><p class="lead">${esc(e.message)}</p><button class="primary" id="retry">${L('Tekrar dene', 'Try again')}</button>`;
    app.querySelector('#retry')?.addEventListener('click', () => treePage(id));
    return;
  }
  const isOwner = owned().some((t) => t.id === id);
  const isNew = sessionStorage.kimTanirNew === id;
  const justFinished = sessionStorage.kimTanirFinished === id;
  sessionStorage.removeItem('kimTanirNew');
  sessionStorage.removeItem('kimTanirFinished');
  const you = tree.balls.find((b) => b.you);
  const owner = esc(tree.ownerName);
  const { who, to } = KINDS[tree.kind];
  const ornaments = (n) => `${n} ornament${n === 1 ? '' : 's'}`;
  const asks = `<p class="eyebrow">${L(`${owner} soruyor`, `${owner} asks`)}</p><h1>${L('Beni ne kadar tanıyorsun?', 'How well do you know me?')}</h1>`;
  const leader = tree.balls.filter((b) => b.level > 0).sort((a, b) => b.level - a.level || a.n - b.n)[0];
  const facts = tree.balls.length ? `<p class="facts">${L(`Ağaçta ${tree.balls.length} top var`, `${ornaments(tree.balls.length)} on the tree`)}${leader ? L(`, tepeye en yakın ${esc(leader.name)} (${leader.level}. kat)`, `, closest to the top is ${esc(leader.name)} (level ${leader.level})`) : ''}</p>` : '';

  // head: gökyüzü bandındaki başlık; talk: Kartopu'nun söylediği; bottom: karın üstündeki eylem.
  let head;
  let talk;
  let bottom;
  let sceneCls = '';
  if (isOwner) {
    head = `<p class="eyebrow">${isNew ? L('Ağacın hazır', 'Your tree is ready') : L('Senin ağacın', 'Your tree')}</p><h1>${owner}</h1>`;
    talk = buddy(tree.balls.length
      ? L(`${tree.balls.length} ${tree.kind === 'friends' ? 'arkadaşın' : 'kişi'} topunu astı.${leader ? ` Şu an tepeye en yakın ${esc(leader.name)}.` : ''}`, `${ornaments(tree.balls.length)} on your tree.${leader ? ` Closest to the top right now: ${esc(leader.name)}.` : ''}`)
      : L(`Ağacın hazır ama henüz boş. Linki gönder, ilk topu ${who} assın.`, `Your tree is ready but still empty. Send the link so ${who} can hang the first ornament.`), tree.balls.length ? 'happy' : 'idle');
    bottom = `<button class="primary" id="share">${L(`Linki ${to} gönder`, `Send the link to ${to}`)}</button>`;
    sceneCls = 'invite'; // paylaş düğmesi küçük telefonda da ilk ekranda
  } else if (you?.done) {
    head = `<p class="eyebrow">${L(`${owner} hakkındaki sonucun`, `Your result for ${owner}`)}</p><p class="big">${levelText(you)}</p>`;
    talk = buddy(`${tree.you.correct}/${tree.total} ${L('doğru', 'right')}. ${verdict(you.level, tree.kind)}`, you.level >= 7 ? 'wow' : you.level >= 4 ? 'happy' : 'sad');
    const shareBtn = (cls) => `<button class="${cls}" id="share">${L('Sonucumu paylaş', 'Share my result')}</button>`;
    bottom = tree.kind === 'love' // sevgili ağacında asıl adım karşılıklı oynamak
      ? `<a class="button primary" href="/kur?k=love" data-go>${L('Sıra sende, kendi ağacını kur', 'Your turn, make your own tree')}</a>${shareBtn('ghost')}`
      : `${shareBtn('primary')}<a class="button ghost" href="/kur" data-go>${L('Sen de kendi ağacını kur', 'Make your own tree')}</a>`;
  } else if (you) {
    head = asks;
    talk = buddy(L(`${you.answered}/${tree.total} soru cevapladın, topun ${you.level ? `${you.level}. katta` : 'henüz yerde'}. Kaldığın yerden devam edelim mi?`, `You answered ${you.answered}/${tree.total} questions, your ornament is ${you.level ? `on level ${you.level}` : 'still on the ground'}. Shall we pick up where you left off?`));
    bottom = `<button class="primary" id="play">${L('Kaldığın yerden devam et', 'Continue where you left off')}</button>`;
    sceneCls = 'invite'; // küçük telefonda da devam düğmesi ilk ekranda görünsün
  } else {
    head = `${asks}${facts}`;
    talk = buddy(L(`<b>${owner}</b> seni yılbaşı ağacına çağırıyor. 20 soru var, her 2 doğruda topun bir dal yukarı çıkar.${tree.balls.length ? '' : ' İlk topu sen asacaksın.'}`, `<b>${owner}</b> invites you to their New Year tree. 20 questions, and every 2 right answers lift your ornament one branch.${tree.balls.length ? '' : ' You will hang the first one.'}`), 'happy');
    const saved = localStorage.kimTanirName ?? '';
    sceneCls = 'invite'; // katıl düğmesi ilk ekranda görünsün
    bottom = `<form id="join" class="join">${bauble(tree.balls.length, saved)}
      <label for="name">${L('Topuna adını yaz', 'Write your name on your ornament')}</label><input id="name" type="text" maxlength="20" autocomplete="given-name" value="${esc(saved)}" required>
      <p class="note" id="resume" hidden>${L('Bu isimle yarım kalmış bir top var. Senin miydi? Öyleyse kaldığın yerden devam et, değilse başka bir isim yaz.', 'An unfinished ornament already has this name. Was it yours? Then pick up where you left off, otherwise write another name.')}</p>
      <button class="primary">${L('Topumu as, başla', 'Hang my ornament, start')}</button></form>`;
  }
  app.innerHTML = `<div class="sky">${head}${sceneHtml(sceneCls)}${flurry}</div>${sceneCls ? bottom + talk : talk + bottom}<div id="stats"></div><div id="ranks">${ranks(tree.balls, tree.total)}</div>
    <a class="button ghost" href="/" data-go>${L('Kim Tanır? ana sayfa', `${NAME} home page`)}</a>${foot()}`;

  let balls = tree.balls;
  const scene = mountScene(() => balls, tree.kind);
  if (justFinished && you) {
    // Oyundan gelince top hâlâ süzülüyor: kamera geri çekilir, çocuklar gelip topu ulaştığı kata asar.
    scene.update(balls.map((b) => (b.you ? { ...b, float: true } : b)));
    scene.focus(scene.position(you.n).y - 200, GAME_VIEW, true);
    setTimeout(() => scene.focus(0, H), 400);
    setTimeout(() => scene.ceremony(balls, you.n, { onHang: () => sfx.hang(), onDone: () => sfx.finish() }), 1300);
  } else scene.update(balls);
  const nameInput = app.querySelector('#join #name');
  const joinBtn = app.querySelector('#join button');
  nameInput?.addEventListener('input', () => {
    app.querySelector('.bauble b').textContent = initial(nameInput.value);
    if (!app.querySelector('#join').dataset.resume) return;
    delete app.querySelector('#join').dataset.resume; // isim değişti: soru geri alınır
    app.querySelector('#resume').hidden = true;
    joinBtn.textContent = L('Topumu as, başla', 'Hang my ornament, start');
  });

  app.querySelector('#share')?.addEventListener('click', (e) =>
    share(id, isOwner
      ? L(`${tree.kind === 'love' ? 'Bu yılbaşı ağacını senin için kurdum' : 'Yılbaşı ağacımı kurdum'}. Beni ne kadar tanıyorsun? Bildikçe topun ağacın tepesine tırmansın.`, `${tree.kind === 'love' ? 'I made this New Year tree for you' : 'I made my New Year tree'}. How well do you know me? The more you get right, the higher your ornament climbs.`)
      : tree.kind === 'love' // sonuç ağacın sahibine yazılır; link de onun ağacına gittiği için "beni tanı" demesin
      ? L(`Seni ${tree.you.correct}/${tree.total} bildim, ${you.level ? `ağacının ${you.level}. katına çıktım` : 'ağacına çıkamadım'}. Topum ağacında, bak:`, `I got ${tree.you.correct}/${tree.total} about you and ${you.level ? `reached level ${you.level} of your tree` : "didn't make it onto your tree"}. My ornament is on your tree, take a look:`)
      : L(`${tree.ownerName} soruyor: Beni ne kadar tanıyorsun? Ben ${tree.you.correct}/${tree.total} bildim, ${you.level ? `ağacın ${you.level}. katına çıktım` : 'ağaca çıkamadım'}. Sen kaçıncı kata çıkabilirsin?`, `${tree.ownerName} asks: How well do you know me? I got ${tree.you.correct}/${tree.total} and ${you.level ? `reached level ${you.level} of the tree` : "didn't make it onto the tree"}. How high can you climb?`), e.currentTarget));
  app.querySelector('#play')?.addEventListener('click', () => { history.pushState(null, '', location.pathname); playPage(tree); });
  app.querySelector('#join')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = app.querySelector('#name').value.trim();
    if (!name) return toast(L('Adını yaz', 'Write your name'));
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      localStorage.kimTanirName = name;
      const form = e.target;
      const joined = await api('POST', `/api/trees/${id}/balls`, { name, resume: form.dataset.resume === name });
      sfx.hang();
      history.pushState(null, '', location.pathname); // telefonun geri tuşu oyundan ağaç sayfasına dönsün
      playPage(joined);
    } catch (err) {
      btn.disabled = false;
      if (err.code !== 'resume') return toast(err.message);
      e.target.dataset.resume = name; // aynı adla bir daha basarsa "benim" demiş olur
      app.querySelector('#resume').hidden = false;
      btn.textContent = L('Benim, devam et', "It's mine, continue");
    }
  });

  // Karşılaştırma yalnızca sahibine ve oyunu bitirene açık; "tümünü göster" açıkken yenilemede kapanmasın.
  const showStats = (stats) => {
    if (!stats) return;
    const box = app.querySelector('#stats');
    box.innerHTML = statsHtml(stats, questionsOf(tree.kind), tree.ownerName, isOwner, you?.n);
    const showAll = () => {
      box.dataset.open = 1;
      box.querySelectorAll('.more').forEach((li) => (li.hidden = false));
      box.querySelector('#more')?.remove();
    };
    if (box.dataset.open) showAll();
    box.querySelector('#more')?.addEventListener('click', showAll);
  };
  showStats(tree.stats);

  // Ağaç sayfası açıkken yeni toplar ve ilerlemeler kendiliğinden gelsin (dakikada bir: günlük istek sınırını yemesin).
  poll = setInterval(async () => {
    if (document.hidden) return;
    try {
      const fresh = await load();
      balls = fresh.balls;
      scene.update(balls);
      app.querySelector('#ranks').innerHTML = ranks(balls, fresh.total);
      showStats(fresh.stats);
    } catch {}
  }, 60000);
}

/* ---------- Oyun ---------- */

const ASK_LINES = L(['Peki bunu biliyor musun?', 'Bu soruda {o} ne seçti?', 'Bunu bilirsen çok iyisin', 'Düşün, acele yok', 'Bunu tahmin et bakalım'],
  ['So, do you know this one?', 'What did {o} pick here?', "If you know this, you're good", 'Think, no rush', 'Go on, guess']);
const RIGHT_LINES = L(['Doğru, bir doğru daha ve topun bir dal yukarı', 'Bildin, az kaldı', 'Doğru, iyi gidiyorsun'], ['Right, one more and your ornament goes up a branch', 'Got it, almost there', "Right, you're doing great"]);

function playPage(tree) {
  const QUESTIONS = questionsOf(tree.kind);
  clearInterval(poll);
  langBtn.hidden = true; // oyun sırasında dil değişmesin, üst satır da sayaç ve kata kalsın
  scrollTo(0, 0);
  const balls = tree.balls;
  const me = balls.find((b) => b.you);
  let { answered, correct, next } = tree.you; // next: bu grubun doğru cevapları
  let group = { q: answered, choices: [] };
  app.innerHTML = `
    <div class="sky"><div class="hud">${orb(me.n)}<span class="count" id="count"></span><span class="lvl" id="lvl"></span></div>${sceneHtml('game')}${flurry}</div>
    ${buddy('', 'idle', 'small')}
    <div class="qcard">
      <h2 id="q"></h2>
      <div class="options" id="opts"></div>
    </div>`;
  const $ = (s) => app.querySelector(s);
  const owner = esc(tree.ownerName);
  const qcard = $('.qcard');
  const scene = mountScene(() => balls, tree.kind);
  scene.update(balls);
  const follow = (instant) => scene.focus(scene.position(me.n).y - 200, GAME_VIEW, instant);
  follow(true);

  function show() {
    if (!app.contains(qcard)) return; // bu arada başka sayfaya geçildi
    if (answered >= tree.total) {
      sessionStorage.kimTanirFinished = tree.id;
      history.replaceState(null, '', `/a/${tree.id}`); // oyunun geçmiş kaydı sonuçla yer değiştirir
      return route();
    }
    const q = QUESTIONS[answered];
    $('#count').textContent = `${L('Soru', 'Question')} ${answered + 1} / ${tree.total}`;
    $('#lvl').textContent = levelText(me);
    $('#q').textContent = q.q;
    $('#opts').className = 'options';
    $('#opts').innerHTML = q.options.map((o, c) => `<button class="opt" data-c="${c}">${pic(tree.kind, answered, c)}<span>${esc(o)}</span></button>`).join('');
    say(app.querySelector('.buddy'), answered === 0 ? L(`Sence ${owner} ne der?`, `What would ${owner} say?`) : pick(ASK_LINES).replace('{o}', owner), 'idle');
  }

  $('#opts').onclick = async (e) => {
    const b = e.target.closest('.opt');
    const opts = $('#opts');
    if (!b || opts.classList.contains('busy')) return;
    opts.classList.add('busy');
    b.classList.add('chosen');
    const choice = Number(b.dataset.c);
    const right = next[group.choices.length];
    const hit = choice === right;
    group.choices.push(choice);
    if (group.choices.length < next.length) localStorage.setItem(waitingKey(tree.id), JSON.stringify(group));
    else {
      try {
        const r = await sendAnswers(tree.id, group);
        next = r.next;
        group = { q: r.answered, choices: [] };
      } catch (err) {
        // Başka bir sekmede ilerlediyse ağaç sayfasından kaldığı yere döner.
        if (err.status === 409) return treePage(tree.id);
        toast(err.message);
        group.choices.pop();
        opts.classList.remove('busy');
        b.classList.remove('chosen');
        return;
      }
    }
    answered++;
    correct += hit;
    const level = Math.floor(correct / 2); // sunucudaki kuralın aynısı
    opts.classList.add('done');
    opts.children[right].classList.add('right');
    if (!hit) b.classList.add('wrong');
    const bud = app.querySelector('.buddy');
    const climbed = level > me.level;
    me.level = level;
    if (climbed) {
      scene.update(balls);
      follow();
      setTimeout(() => scene.sparkle(me.n), 950);
      const lvl = $('#lvl');
      lvl.textContent = levelText(me);
      lvl.classList.remove('bump');
      void lvl.offsetWidth; // animasyonu yeniden başlat
      lvl.classList.add('bump');
      if (me.level === 10) { sfx.finish(); say(bud, tree.kind === 'love' ? L('Tepeye ulaştın, kalbin hemen yanındasın', "You reached the top, right next to the heart") : L('Tepeye ulaştın, yıldızın hemen yanındasın', "You reached the top, right next to the star"), 'wow'); }
      else { sfx.climb(); say(bud, L(`Bir dal yukarı, artık ${me.level}. kattasın`, `Up a branch, you're on level ${me.level} now`), 'happy'); }
    } else if (hit) {
      scene.hop(me.n);
      sfx.right();
      say(bud, answered < tree.total ? pick(RIGHT_LINES) : L('Doğru', 'Right'), 'happy');
    } else {
      scene.hop(me.n, 'shake');
      sfx.wrong();
      say(bud, L(`Olmadı, ${owner} “${esc(QUESTIONS[answered - 1].options[right])}” demişti`, `Nope, ${owner} said “${esc(QUESTIONS[answered - 1].options[right])}”`), 'sad');
    }
    setTimeout(show, climbed ? 2000 : 1600);
  };
  show();
}

route();
