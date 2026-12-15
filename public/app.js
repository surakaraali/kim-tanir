import { QUESTIONS } from '/questions.js';
import { createScene, startSnow, BALL_COLORS, H } from '/tree.js';

const orb = (n, small = false) => `<span class="orb${small ? ' small' : ''}" style="--c:${BALL_COLORS[n % BALL_COLORS.length]}" aria-hidden="true"></span>`;

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const token = (localStorage.kimTanirToken ??= crypto.randomUUID()); // bu tarayıcının topu
const owned = () => JSON.parse(localStorage.kimTanirOwned || '[]');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const GAME_VIEW = 330; // oyun sırasında kameranın gösterdiği yükseklik
let poll = null;


function toast(text, ms = 2600) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.hidden = true), ms);
}

async function api(method, path, body, headers = {}) {
  const res = await fetch(path, { method, headers: { 'Content-Type': 'application/json', 'X-Token': token, ...headers }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Bir şeyler ters gitti, tekrar dene.'), { status: res.status });
  return data;
}

async function share(id, text) {
  const url = `${location.origin}/a/${id}`;
  if (navigator.share) {
    try { return await navigator.share({ title: 'Kim Tanır?', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast('Link kopyalandı, istediğin yere yapıştır');
  } catch {
    toast(url, 6000);
  }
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

const sceneHtml = (cls = '') => `<div class="scene ${cls}"><svg role="img" aria-label="Yılbaşı ağacı"></svg><canvas class="snow" aria-hidden="true"></canvas></div>`;
const levelText = (b) => (b.level ? `${b.level}. kat` : 'Yerde');

function mountScene(getBalls) {
  startSnow(app.querySelector('.scene .snow'));
  return createScene(app.querySelector('.scene svg'), {
    onTap: (n) => {
      const b = getBalls().find((x) => x.n === n);
      if (b) toast(`${b.name} · ${b.level ? `${b.level}. kat` : 'henüz ağaca çıkamadı'}`);
    },
  });
}

/* ---------- Ana sayfa ---------- */

function homePage() {
  const mine = owned();
  app.innerHTML = `
    <h1>Kim Tanır?</h1>
    <p class="lead">20 soruyu kendin için cevapla, ağacını arkadaşlarına gönder. Seni bildikçe topları ağacın tepesine tırmansın.</p>
    ${sceneHtml()}
    <a class="button primary" href="/kur" data-go>Ağacımı kur</a>
    ${mine.length ? `<div class="owned"><p class="muted">Kurduğun ağaçlar</p>${mine.map((t) => `<a href="/a/${t.id}" data-go>${esc(t.name)} · ağacı gör →</a>`).join('')}</div>` : ''}`;
  // Tanıtım: toplar yerden kalkıp sırayla dallarına tırmanır.
  const levels = [10, 7, 3, 5, 0, 8, 2, 6, 4];
  const demo = ['Ahmet', 'Selin', 'Can', 'Zeynep', 'Mert', 'Ece', 'Deniz', 'Ada', 'Kerem'].map((name, n) => ({ n, name, level: 0 }));
  const scene = mountScene(() => demo);
  scene.update(demo);
  setTimeout(() => {
    demo.forEach((b, n) => { b.level = levels[n]; scene.position(n).g.style.transitionDelay = `${n * 140}ms`; });
    scene.update(demo);
  }, 700);
}

/* ---------- Ağaç kurma: ad + 20 soru ---------- */

const loadDraft = () => JSON.parse(localStorage.kimTanirDraft || 'null') ?? { name: '', answers: [], step: 0 };
const saveDraft = (d) => (localStorage.kimTanirDraft = JSON.stringify(d));

function setupPage() {
  const d = loadDraft();
  if (d.step === 0) {
    app.innerHTML = `
      <a class="button ghost back" href="/" data-go>← Vazgeç</a>
      <h1 class="section">Önce adın</h1>
      <p class="lead">Arkadaşların ağacının tepesinde bu adı görecek. Sonra 20 soruyu kendin için cevaplayacaksın.</p>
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
  app.innerHTML = `<div class="setup">
    <div class="step"><button class="ghost back" id="back">← Geri</button><span>${d.step} / ${QUESTIONS.length}</span></div>
    <div class="progress"><span style="transform:scaleX(${i / QUESTIONS.length})"></span></div>
    <div class="qcard">
      <p class="card-meta">Kendi cevabını seç</p>
      <h2>${esc(q.q)}</h2>
      <div class="options">${q.options.map((o, c) => `<button class="opt ${d.answers[i] === c ? 'chosen' : ''}" data-c="${c}">${esc(o)}</button>`).join('')}</div>
    </div></div>`;
  app.querySelector('#back').onclick = () => { d.step--; saveDraft(d); setupPage(); };
  const opts = app.querySelector('.options');
  opts.onclick = (e) => {
    const b = e.target.closest('.opt');
    if (!b || opts.dataset.busy) return;
    opts.dataset.busy = 1;
    opts.querySelector('.chosen')?.classList.remove('chosen');
    b.classList.add('chosen');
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
      <span class="lvl ${b.done ? '' : 'playing'}">${b.done ? levelText(b) : `${b.answered}/${total} · ${levelText(b)}`}</span>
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
    <p class="note">${isOwner ? '✓ senin cevabın' : `✓ ${esc(ownerName)} böyle cevapladı, ${orb(yourN, true)} senin seçimin`} · en çok yanılınan sorular en üstte</p>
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
  } catch {
    app.innerHTML = '<h1 class="section">Bu ağaç bulunamadı</h1><p class="lead">Link eksik ya da yanlış olabilir</p><a class="button primary" href="/" data-go>Ana sayfaya dön</a>';
    return;
  }
  const isOwner = owned().some((t) => t.id === id);
  const isNew = sessionStorage.kimTanirNew === id;
  const justFinished = sessionStorage.kimTanirFinished === id;
  sessionStorage.removeItem('kimTanirNew');
  sessionStorage.removeItem('kimTanirFinished');
  const you = tree.balls.find((b) => b.you);
  const asks = `<p class="eyebrow">${esc(tree.ownerName)} soruyor</p><h1>Beni ne kadar tanıyorsun?</h1>`;

  let top;
  let bottom;
  if (isOwner) {
    top = `<p class="eyebrow">${isNew ? 'Ağacın hazır' : 'Senin ağacın'}</p><h1>${esc(tree.ownerName)}</h1>
      <p class="lead">${tree.balls.length ? `${tree.balls.length} arkadaşın topunu astı` : 'Ağaç henüz boş. Linki gönder, ilk topu arkadaşların assın.'}</p>`;
    bottom = '<button class="primary" id="share">Linki arkadaşlarına gönder</button>';
  } else if (you?.done) {
    top = `<p class="eyebrow">${esc(tree.ownerName)} hakkındaki sonucun</p><p class="big">${levelText(you)}</p>
      <p class="lead">${tree.you.correct}/${tree.total} doğru. ${verdict(you.level)}</p>`;
    bottom = '<button class="primary" id="share">Sonucumu paylaş</button><a class="button ghost" href="/kur" data-go>Sen de kendi ağacını kur</a>';
  } else if (you) {
    top = `${asks}<p class="lead">${you.answered}/${tree.total} soru cevapladın, topun ${you.level ? `${you.level}. katta` : 'henüz yerde'}</p>`;
    bottom = '<button class="primary" id="play">Kaldığın yerden devam et</button>';
  } else {
    top = `${asks}<p class="lead">20 soru, 10 kat. Her 2 doğru cevapta topun bir dal yukarı çıkar. ${tree.balls.length ? `${tree.balls.length} kişi topunu astı.` : 'İlk topu sen asacaksın.'}</p>`;
    bottom = `<form id="join"><label for="name">Adın</label><input id="name" type="text" maxlength="20" autocomplete="given-name" value="${esc(localStorage.kimTanirName ?? '')}" required>
      <button class="primary">Topumu as, başla</button></form>`;
  }
  app.innerHTML = `${top}${sceneHtml()}${bottom}<div id="stats"></div><div id="ranks">${ranks(tree.balls, tree.total)}</div>
    <a class="button ghost" href="/" data-go>Kim Tanır? ana sayfa</a>`;

  let balls = tree.balls;
  const scene = mountScene(() => balls);
  scene.update(balls);
  if (justFinished && you) {
    // Oyundan gelince kamera topundan başlayıp tüm ağacı gösterecek şekilde geri çekilir.
    scene.focus(scene.position(you.n).y - 200, GAME_VIEW, true);
    setTimeout(() => { scene.focus(0, H); scene.sparkle(you.n); }, 500);
  }

  app.querySelector('#share')?.addEventListener('click', () =>
    share(id, isOwner
      ? 'Yılbaşı ağacımı kurdum. Beni ne kadar tanıyorsun? Bildikçe topun ağacın tepesine tırmansın.'
      : `${tree.ownerName} soruyor: Beni ne kadar tanıyorsun? Ben ${tree.you.correct}/${tree.total} bildim, ${you.level ? `ağacın ${you.level}. katına çıktım` : 'ağaca çıkamadım'}. Sen kaçıncı kata çıkabilirsin?`));
  app.querySelector('#play')?.addEventListener('click', () => playPage(tree));
  app.querySelector('#join')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = app.querySelector('#name').value.trim();
    if (!name) return toast('Adını yaz');
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      localStorage.kimTanirName = name;
      playPage(await api('POST', `/api/trees/${id}/balls`, { name }));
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

function playPage(tree) {
  clearInterval(poll);
  scrollTo(0, 0);
  const balls = tree.balls;
  const me = balls.find((b) => b.you);
  let answered = tree.you.answered;
  app.innerHTML = `
    <div class="hud"><span class="count" id="count"></span><span class="lvl" id="lvl"></span></div>
    ${sceneHtml('game')}
    <div class="qcard">
      <h2 id="q"></h2>
      <div class="options" id="opts"></div>
      <p class="feedback" id="fb" aria-live="polite"></p>
    </div>`;
  const $ = (s) => app.querySelector(s);
  const scene = mountScene(() => balls);
  scene.update(balls);
  const follow = (instant) => scene.focus(scene.position(me.n).y - 200, GAME_VIEW, instant);
  follow(true);

  function show() {
    if (answered >= tree.total) {
      sessionStorage.kimTanirFinished = tree.id;
      return go(`/a/${tree.id}`);
    }
    const q = QUESTIONS[answered];
    $('#count').textContent = `Soru ${answered + 1} / ${tree.total}`;
    $('#lvl').textContent = levelText(me);
    $('#q').textContent = q.q;
    $('#opts').className = 'options';
    $('#opts').innerHTML = q.options.map((o, c) => `<button class="opt" data-c="${c}">${esc(o)}</button>`).join('');
    $('#fb').textContent = '';
    $('#fb').className = 'feedback';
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
    const fb = $('#fb');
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
      fb.textContent = me.level === 10 ? 'Tepeye ulaştın' : `Bir dal yukarı, artık ${me.level}. kattasın`;
      fb.className = 'feedback up';
    } else if (r.hit) {
      scene.hop(me.n);
      fb.textContent = 'Doğru, bir doğru daha ve bir dal yukarı';
      fb.className = 'feedback up';
    } else {
      scene.hop(me.n, 'shake');
      fb.textContent = `${tree.ownerName} “${QUESTIONS[answered - 1].options[r.answer]}” demişti`;
      fb.className = 'feedback miss';
    }
    setTimeout(show, climbed ? 2000 : 1600);
  };
  show();
}

route();
