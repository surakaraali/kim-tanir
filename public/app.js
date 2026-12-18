import { QUESTIONS } from '/questions.js';
import { createScene, BALL_COLORS, H } from '/tree.js';
import { buddy, say } from '/snowman.js';
import { pic } from '/pics.js';
import { sfx, toggleSound, soundOn } from '/sound.js';

const orb = (n, small = false) => `<span class="orb${small ? ' small' : ''}" style="--c:${BALL_COLORS[n % BALL_COLORS.length]}" aria-hidden="true"></span>`;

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
  soundBtn.setAttribute('aria-label', soundOn() ? 'Sesi kapat' : 'Sesi aç');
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
    throw Object.assign(new Error('Bağlantı yok gibi, internetini kontrol edip tekrar dene'), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Bir şeyler ters gitti, tekrar dene.'), { status: res.status });
  return data;
}

async function share(id, text, btn) {
  const url = `${location.origin}/a/${id}`;
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
  } catch {
    return toast(url, 6000); // pano kapalıysa (bazı uygulama içi tarayıcılar) link elle kopyalansın
  }
  btn.dataset.label ??= btn.textContent; // iki hızlı tıklamada asıl yazı kaybolmasın
  btn.textContent = 'Kopyalandı';
  toast('Link kopyalandı, istediğin yere yapıştır');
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
  clearInterval(poll);
  scrollTo(0, 0);
  const m = location.pathname.match(/^\/a\/([a-z0-9]{8})\/?$/);
  if (m) return treePage(m[1]);
  if (location.pathname === '/kur') return setupPage();
  homePage();
}

// Gökyüzü boyunca, başlıktan kar zeminine kadar yağan kar: 40 tane, her biri farklı boy, hız ve rüzgârla.
const flurry = `<div class="flurry" aria-hidden="true">${Array.from({ length: 40 }, () => {
  const r = Math.random;
  return `<i style="--l:${(r() * 100).toFixed(1)}%;--s:${(2 + r() * 3).toFixed(1)}px;--o:${(0.7 + r() * 0.3).toFixed(2)};--t:${(7 + r() * 7).toFixed(1)}s;--d:${(-r() * 14).toFixed(1)}s;--x:${((r() - 0.5) * 80).toFixed(0)}px"></i>`;
}).join('')}</div>`;
const sceneHtml = (cls = '') => `<div class="scene ${cls}"><svg role="img" aria-label="Yılbaşı ağacı"></svg></div>`;
const levelText = (b) => (b.level ? `${b.level}. kat` : 'Yerde');

function mountScene(getBalls) {
  return createScene(app.querySelector('.scene svg'), {
    onTap: (n) => {
      const b = getBalls().find((x) => x.n === n);
      if (b) toast(`${b.name}: ${b.level ? `${b.level}. kat` : 'henüz ağaca çıkamadı'}`);
    },
  });
}

/* ---------- Ana sayfa ---------- */

function homePage() {
  const mine = owned();
  app.innerHTML = `
    <div class="sky"><h1>Kim Tanır?</h1>${sceneHtml()}${flurry}</div>
    ${buddy('Selam, ben Kartopu. Sen 20 soruyu kendin için cevapla, linki arkadaşlarına at. Seni bildikçe topları ağacın tepesine tırmanır.')}
    <a class="button primary" href="/kur" data-go>Ağacımı kur</a>
    ${mine.length ? `<div class="owned"><p class="muted">Kurduğun ağaçlar</p>${mine.map((t) => `<a href="/a/${t.id}" data-go>${esc(t.name)}<span>Ağacı aç</span></a>`).join('')}</div>` : ''}
    <p class="foot">Öneri ve şikayetler için <a href="mailto:iletisim@surakaraali.dev?subject=Kim%20Tan%C4%B1r%3F">iletisim@surakaraali.dev</a><br><a href="/gizlilik">Gizlilik</a></p>`;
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

/* ---------- Ağaç kurma: ad + 20 soru ---------- */

const SETUP_LINES = ['Bunu bilen çıkar mı acaba', 'Hmm, ben de merak ettim', 'Bu kolay gibi ama değil', 'Bunu en yakınların bilir', 'Not alıyorum', 'Bu soru ayırt eder', 'İlginç bir seçim olacak', 'Kimse tahmin edemeyecek bence'];
const loadDraft = () => JSON.parse(localStorage.kimTanirDraft || 'null') ?? { name: '', answers: [], step: 0 };
const saveDraft = (d) => (localStorage.kimTanirDraft = JSON.stringify(d));

function setupPage() {
  const d = loadDraft();
  if (d.step === 0) {
    app.innerHTML = `
      <a class="button ghost back" href="/" data-go>← Vazgeç</a>
      <h1 class="section">Önce adın</h1>
      ${buddy('Arkadaşların ağacının tepesinde bu adı görecek. Sonra 20 soruyu kendin için cevaplayacaksın.')}
      <form id="f">
        <label for="name">Adın</label>
        <input id="name" type="text" maxlength="20" autocomplete="given-name" value="${esc(d.name)}" required>
        <button class="primary">Sorulara geç</button>
      </form>`;
    app.querySelector('#f').onsubmit = (e) => {
      e.preventDefault();
      d.name = app.querySelector('#name').value.trim();
      if (!d.name) return toast('Adını yaz');
      d.step = 1;
      saveDraft(d);
      setupPage();
    };
    return;
  }
  const i = d.step - 1;
  const q = QUESTIONS[i];
  const line = i === 0 ? ['Dürüst cevapla, arkadaşların bunu tahmin edecek', 'happy']
    : i === 9 ? ['Yarıladık bile', 'happy']
    : i === QUESTIONS.length - 1 ? ['Son soru, sonra ağacın hazır', 'wow']
    : [SETUP_LINES[i % SETUP_LINES.length], 'idle'];
  app.innerHTML = `<div class="setup">
    <div class="step"><button class="ghost back" id="back">← Geri</button><span>${d.step} / ${QUESTIONS.length}</span></div>
    <div class="progress"><span style="transform:scaleX(${i / QUESTIONS.length})"></span></div>
    ${buddy(line[0], line[1], 'small')}
    <div class="qcard">
      <p class="card-meta">Kendi cevabını seç</p>
      <h2>${esc(q.q)}</h2>
      <div class="options">${q.options.map((o, c) => `<button class="opt ${d.answers[i] === c ? 'chosen' : ''}" data-c="${c}">${pic(i, c)}<span>${esc(o)}</span></button>`).join('')}</div>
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
  app.innerHTML = '<p class="loading">Ağacın süsleniyor…</p>';
  try {
    const { id, ownerKey } = await api('POST', '/api/trees', { name: d.name, answers: d.answers });
    localStorage.kimTanirOwned = JSON.stringify([{ id, name: d.name, ownerKey }, ...owned()]);
    localStorage.removeItem('kimTanirDraft');
    sessionStorage.kimTanirNew = id;
    go(`/a/${id}`);
  } catch (e) {
    toast(e.message);
    setupPage();
  }
}

/* ---------- Ağaç sayfası ---------- */

function ranks(balls, total) {
  if (!balls.length) return '';
  const list = [...balls].sort((a, b) => b.level - a.level || b.answered - a.answered || a.n - b.n);
  return `<section class="section"><h2>Ağaçtakiler</h2><ol class="ranks">${list.map((b) => `
    <li class="${b.you ? 'you' : ''}">
      ${orb(b.n)}
      <span class="name">${esc(b.name)}${b.you ? ' (sen)' : ''}</span>
      <span class="lvl ${b.done ? '' : 'playing'}">${b.done ? levelText(b) : `${b.answered}/${total} soru, ${levelText(b)}`}</span>
    </li>`).join('')}</ol></section>`;
}

// Soru soru kim ne dedi: en çok yanılınan sorular en üstte, ilk 5'i açık.
function statsHtml(data, ownerName, isOwner, yourN) {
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
        <span class="pl">${esc(o)}${c === r.answer ? ' ✓' : ''}${r.yours === c ? `${orb(yourN, true)}<span class="sr">, senin cevabın</span>` : ''}</span>
        <span class="pb"><span style="width:${pct(c)}%"></span></span>
        <span class="pp">%${pct(c)}</span>
      </div>`).join('');
    return `<li${k >= 5 ? ' class="more" hidden' : ''}><p class="sq">${esc(q.q)}</p>${opts}<p class="sn">${r.total} kişiden ${r.counts[r.answer]} kişi bildi</p></li>`;
  }).join('');
  return `<section class="section">
    <h2>${isOwner ? 'Seni en az tanıdıkları sorular' : 'Herkes ne dedi?'}</h2>
    <p class="note">En çok yanılınan sorular en üstte. ${isOwner ? '✓ işaretli olan senin cevabın.' : `✓ ${esc(ownerName)} böyle cevapladı, ${orb(yourN, true)} senin seçimin.`}</p>
    <ol class="stats">${items}</ol>
    ${rows.length > 5 ? '<button class="ghost" id="more">Tüm soruları göster</button>' : ''}</section>`;
}

const verdict = (level) =>
  level === 10 ? 'Tepeye çıktın, ruh ikizi gibisiniz.'
  : level >= 7 ? 'Çok iyi tanıyorsun, tepeye az kaldı.'
  : level >= 4 ? 'Fena değil ama daha çok kahve içmeniz lazım.'
  : level >= 1 ? 'Biraz tanıyorsun. Biraz.'
  : 'Ağaca çıkamadın… Bu ilişkinin bir sohbete ihtiyacı var.';

async function treePage(id) {
  app.innerHTML = '<p class="loading">Ağaç yükleniyor…</p>';
  let tree;
  try {
    tree = await api('GET', `/api/trees/${id}`);
  } catch (e) {
    app.innerHTML = e.status === 404
      ? '<h1 class="section">Bu ağaç bulunamadı</h1><p class="lead">Link eksik ya da yanlış olabilir</p><a class="button primary" href="/" data-go>Ana sayfaya dön</a>'
      : `<h1 class="section">Ağaç açılamadı</h1><p class="lead">${esc(e.message)}</p><button class="primary" id="retry">Tekrar dene</button>`;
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
  const asks = `<p class="eyebrow">${owner} soruyor</p><h1>Beni ne kadar tanıyorsun?</h1>`;
  const leader = tree.balls.filter((b) => b.level > 0).sort((a, b) => b.level - a.level || a.n - b.n)[0];
  const facts = tree.balls.length ? `<p class="facts">Ağaçta ${tree.balls.length} top var${leader ? `, tepeye en yakın ${esc(leader.name)} (${leader.level}. kat)` : ''}</p>` : '';

  // head: gökyüzü bandındaki başlık; talk: Kartopu'nun söylediği; bottom: karın üstündeki eylem.
  let head;
  let talk;
  let bottom;
  let sceneCls = '';
  if (isOwner) {
    head = `<p class="eyebrow">${isNew ? 'Ağacın hazır' : 'Senin ağacın'}</p><h1>${owner}</h1>`;
    talk = buddy(tree.balls.length
      ? `${tree.balls.length} arkadaşın topunu astı.${leader ? ` Şu an tepeye en yakın ${esc(leader.name)}.` : ''}`
      : 'Ağacın hazır ama henüz boş. Linki gönder, ilk topu arkadaşların assın.', tree.balls.length ? 'happy' : 'idle');
    bottom = '<button class="primary" id="share">Linki arkadaşlarına gönder</button>';
  } else if (you?.done) {
    head = `<p class="eyebrow">${owner} hakkındaki sonucun</p><p class="big">${levelText(you)}</p>`;
    talk = buddy(`${tree.you.correct}/${tree.total} doğru. ${verdict(you.level)}`, you.level >= 7 ? 'wow' : you.level >= 4 ? 'happy' : 'sad');
    bottom = '<button class="primary" id="share">Sonucumu paylaş</button><a class="button ghost" href="/kur" data-go>Sen de kendi ağacını kur</a>';
  } else if (you) {
    head = asks;
    talk = buddy(`${you.answered}/${tree.total} soru cevapladın, topun ${you.level ? `${you.level}. katta` : 'henüz yerde'}. Kaldığın yerden devam edelim mi?`);
    bottom = '<button class="primary" id="play">Kaldığın yerden devam et</button>';
  } else {
    head = `${asks}${facts}`;
    talk = buddy(`<b>${owner}</b> seni yılbaşı ağacına çağırıyor. 20 soru var, her 2 doğruda topun bir dal yukarı çıkar.${tree.balls.length ? '' : ' İlk topu sen asacaksın.'}`, 'happy');
    const saved = localStorage.kimTanirName ?? '';
    sceneCls = 'invite'; // katıl düğmesi ilk ekranda görünsün
    bottom = `<form id="join" class="join">${bauble(tree.balls.length, saved)}
      <label for="name">Topuna adını yaz</label><input id="name" type="text" maxlength="20" autocomplete="given-name" value="${esc(saved)}" required>
      <button class="primary">Topumu as, başla</button></form>`;
  }
  app.innerHTML = `<div class="sky">${head}${sceneHtml(sceneCls)}${flurry}</div>${sceneCls ? bottom + talk : talk + bottom}<div id="stats"></div><div id="ranks">${ranks(tree.balls, tree.total)}</div>
    <a class="button ghost" href="/" data-go>Kim Tanır? ana sayfa</a><p class="foot">Öneri ve şikayetler için <a href="mailto:iletisim@surakaraali.dev?subject=Kim%20Tan%C4%B1r%3F">iletisim@surakaraali.dev</a><br><a href="/gizlilik">Gizlilik</a></p>`;

  let balls = tree.balls;
  const scene = mountScene(() => balls);
  if (justFinished && you) {
    // Oyundan gelince top hâlâ süzülüyor: kamera geri çekilir, çocuklar gelip topu ulaştığı kata asar.
    scene.update(balls.map((b) => (b.you ? { ...b, float: true } : b)));
    scene.focus(scene.position(you.n).y - 200, GAME_VIEW, true);
    setTimeout(() => scene.focus(0, H), 400);
    setTimeout(() => scene.ceremony(balls, you.n, { onHang: () => sfx.hang(), onDone: () => sfx.finish() }), 1300);
  } else scene.update(balls);
  const nameInput = app.querySelector('#join #name');
  nameInput?.addEventListener('input', () => (app.querySelector('.bauble b').textContent = initial(nameInput.value)));

  app.querySelector('#share')?.addEventListener('click', (e) =>
    share(id, isOwner
      ? 'Yılbaşı ağacımı kurdum. Beni ne kadar tanıyorsun? Bildikçe topun ağacın tepesine tırmansın.'
      : `${tree.ownerName} soruyor: Beni ne kadar tanıyorsun? Ben ${tree.you.correct}/${tree.total} bildim, ${you.level ? `ağacın ${you.level}. katına çıktım` : 'ağaca çıkamadım'}. Sen kaçıncı kata çıkabilirsin?`, e.currentTarget));
  app.querySelector('#play')?.addEventListener('click', () => { history.pushState(null, '', location.pathname); playPage(tree); });
  app.querySelector('#join')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = app.querySelector('#name').value.trim();
    if (!name) return toast('Adını yaz');
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      localStorage.kimTanirName = name;
      const joined = await api('POST', `/api/trees/${id}/balls`, { name });
      sfx.hang();
      history.pushState(null, '', location.pathname); // telefonun geri tuşu oyundan ağaç sayfasına dönsün
      playPage(joined);
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
    }
  });

  // Karşılaştırma yalnızca sahibine ve oyunu bitirene açık; "tümünü göster" açıkken yenilemede kapanmasın.
  const ownerKey = owned().find((t) => t.id === id)?.ownerKey;
  const canSee = (isOwner && ownerKey) || you?.done;
  const loadStats = async () => {
    if (!canSee) return;
    try {
      const box = app.querySelector('#stats');
      const open = box.dataset.open;
      box.innerHTML = statsHtml(await api('GET', `/api/trees/${id}/stats`, null, ownerKey ? { 'X-Owner': ownerKey } : {}), tree.ownerName, isOwner, you?.n);
      const showAll = () => {
        box.dataset.open = 1;
        box.querySelectorAll('.more').forEach((li) => (li.hidden = false));
        box.querySelector('#more')?.remove();
      };
      if (open) showAll();
      box.querySelector('#more')?.addEventListener('click', showAll);
    } catch {}
  };
  loadStats();

  // Ağaç sayfası açıkken yeni toplar ve ilerlemeler kendiliğinden gelsin.
  poll = setInterval(async () => {
    if (document.hidden) return;
    try {
      const fresh = await api('GET', `/api/trees/${id}`);
      balls = fresh.balls;
      scene.update(balls);
      app.querySelector('#ranks').innerHTML = ranks(balls, fresh.total);
      loadStats();
    } catch {}
  }, 15000);
}

/* ---------- Oyun ---------- */

const ASK_LINES = ['Peki bunu biliyor musun?', 'Bu soruda {o} ne seçti?', 'Bunu bilirsen çok iyisin', 'Düşün, acele yok', 'Bunu tahmin et bakalım'];
const RIGHT_LINES = ['Doğru, bir doğru daha ve topun bir dal yukarı', 'Bildin, az kaldı', 'Doğru, iyi gidiyorsun'];

function playPage(tree) {
  clearInterval(poll);
  scrollTo(0, 0);
  const balls = tree.balls;
  const me = balls.find((b) => b.you);
  let answered = tree.you.answered;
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
  const scene = mountScene(() => balls);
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
    $('#count').textContent = `Soru ${answered + 1} / ${tree.total}`;
    $('#lvl').textContent = levelText(me);
    $('#q').textContent = q.q;
    $('#opts').className = 'options';
    $('#opts').innerHTML = q.options.map((o, c) => `<button class="opt" data-c="${c}">${pic(answered, c)}<span>${esc(o)}</span></button>`).join('');
    say(app.querySelector('.buddy'), answered === 0 ? `Sence ${owner} ne der?` : pick(ASK_LINES).replace('{o}', owner), 'idle');
  }

  $('#opts').onclick = async (e) => {
    const b = e.target.closest('.opt');
    const opts = $('#opts');
    if (!b || opts.classList.contains('busy')) return;
    opts.classList.add('busy');
    b.classList.add('chosen');
    let r;
    try {
      r = await api('POST', `/api/trees/${tree.id}/answer`, { q: answered, choice: Number(b.dataset.c) });
    } catch (err) {
      // Başka bir sekmede ilerlediyse ağaç sayfasından kaldığı yere döner.
      if (err.status === 409) return treePage(tree.id);
      toast(err.message);
      opts.classList.remove('busy');
      b.classList.remove('chosen');
      return;
    }
    answered = r.answered;
    opts.classList.add('done');
    opts.children[r.answer].classList.add('right');
    if (!r.hit) b.classList.add('wrong');
    const bud = app.querySelector('.buddy');
    const climbed = r.level > me.level;
    me.level = r.level;
    if (climbed) {
      scene.update(balls);
      follow();
      setTimeout(() => scene.sparkle(me.n), 950);
      const lvl = $('#lvl');
      lvl.textContent = levelText(me);
      lvl.classList.remove('bump');
      void lvl.offsetWidth; // animasyonu yeniden başlat
      lvl.classList.add('bump');
      if (me.level === 10) { sfx.finish(); say(bud, 'Tepeye ulaştın, yıldızın hemen yanındasın', 'wow'); }
      else { sfx.climb(); say(bud, `Bir dal yukarı, artık ${me.level}. kattasın`, 'happy'); }
    } else if (r.hit) {
      scene.hop(me.n);
      sfx.right();
      say(bud, answered < tree.total ? pick(RIGHT_LINES) : 'Doğru', 'happy');
    } else {
      scene.hop(me.n, 'shake');
      sfx.wrong();
      say(bud, `Olmadı, ${owner} “${esc(QUESTIONS[answered - 1].options[r.answer])}” demişti`, 'sad');
    }
    setTimeout(show, climbed ? 2000 : 1600);
  };
  show();
}

route();
