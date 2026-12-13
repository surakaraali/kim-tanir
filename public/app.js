const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

const BANK = [
  ['En sevdiğim mevsim hangisi?', ['Yaz', 'Kış', 'İlkbahar', 'Sonbahar']],
  ['Kahvaltıda olmazsa olmazım ne?', ['Çay', 'Kahve', 'Simit', 'Kahvaltı yapmam']],
  ['Tatilde hangisini seçerim?', ['Deniz kenarı', 'Dağ evi', 'Büyük şehir', 'Evde kalırım']],
  ['Hangi hayvanı daha çok severim?', ['Kedi', 'Köpek', 'Kuş', 'Hiçbirini']],
  ['Film gecesinde ne açarım?', ['Komedi', 'Korku', 'Romantik', 'Belgesel']],
  ['Stresliyken ne yaparım?', ['Uyurum', 'Bir şeyler yerim', 'Yürüyüşe çıkarım', 'Birini ararım']],
  ['Ben hangisiyim?', ['Kesin gece kuşu', 'Sabah insanı', 'Duruma göre', 'Hep uykuluyum']],
  ['Mesajlara ne kadar hızlı dönerim?', ['Hemen', 'Birkaç saat içinde', 'Ertesi gün', 'Görürüm, unuturum']],
  ['Bir süper gücüm olsa hangisi olurdu?', ['Görünmezlik', 'Uçmak', 'Zamanı durdurmak', 'Akıl okumak']],
  ['Bir partide beni nerede bulursun?', ['Dans ederken', 'Mutfakta', 'Bir köşede sohbette', 'Çoktan çıkmışımdır']],
  ['Beni en çok ne sinirlendirir?', ['Geç kalınması', 'Gürültü', 'Yalan', 'Açlık']],
  ['Son kalan dilim pizzayı ne yaparım?', ['Hemen alırım', 'Teklif ederim', 'Bölüşürüz', 'Pizza sevmem']],
];

const CODE_LETTERS = 'ABCDEFGHJKLMNPRSTUVYZ';
const id = localStorage.kimTanirId ??= crypto.randomUUID();
let session = JSON.parse(sessionStorage.kimTanirSession || 'null'); // {code, role, name}
let draft = JSON.parse(localStorage.kimTanirDraft || 'null') ?? { name: '', questions: BANK.map(([q, options]) => ({ q, options: [...options], answer: null })) };
let ws = null;
let state = null;
let retries = 0;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const saveDraft = () => (localStorage.kimTanirDraft = JSON.stringify(draft));
const send = (msg) => ws?.readyState === 1 && ws.send(JSON.stringify({ id, ...msg }));

function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.hidden = true), 3500);
}

function leave(message) {
  session = null;
  state = null;
  sessionStorage.removeItem('kimTanirSession');
  ws?.close();
  ws = null;
  history.replaceState(null, '', '/');
  renderHome();
  if (message) toast(message);
}

function connect() {
  const socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${session.code}`);
  ws = socket;
  socket.onopen = () => {
    if (session.role === 'host') send({ t: 'host', name: draft.name, questions: draft.questions });
    else send({ t: 'join', name: session.name });
  };
  socket.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.t === 'error') {
      if (!state) return leave(msg.text);
      // Bu bağlantı odaya giremediyse (ör. oda yeniden başladı, ev sahibi henüz dönmedi) kapatıp yeniden dene.
      if (!socket.joined) return ++retries > 20 ? leave(msg.text) : socket.close();
      return toast(msg.text);
    }
    socket.joined = true;
    retries = 0;
    state = msg;
    render();
  };
  socket.onclose = () => {
    if (ws === socket && session) setTimeout(() => ws === socket && session && connect(), 1500);
  };
}

function begin(code, role, name) {
  session = { code, role, name };
  sessionStorage.kimTanirSession = JSON.stringify(session);
  history.replaceState(null, '', `/?oda=${code}`);
  app.innerHTML = '<p class="muted">Bağlanıyor…</p>';
  connect();
}

/* ---------- Ekranlar ---------- */

function renderHome() {
  const code = new URLSearchParams(location.search).get('oda')?.toUpperCase() ?? '';
  app.innerHTML = `
    <h1>Kim Tanır<span>?</span></h1>
    <p class="muted">Kendinle ilgili soruları cevapla, linki arkadaşlarına at. Seni en iyi kim tanıyor, görelim.</p>
    <form id="join">
      <label for="code">Oda kodu</label>
      <input id="code" type="text" maxlength="4" autocomplete="off" value="${esc(code)}" required>
      <label for="name">Adın</label>
      <input id="name" type="text" maxlength="20" autocomplete="nickname" value="${esc(localStorage.kimTanirName ?? '')}" required>
      <button class="primary">Odaya katıl</button>
    </form>
    <p class="divider">ya da</p>
    <button id="host" style="width:100%">Kendi oyununu kur</button>`;
  if (code) app.querySelector('#name').focus();
  app.querySelector('#join').onsubmit = (e) => {
    e.preventDefault();
    const c = app.querySelector('#code').value.trim().toUpperCase();
    const n = app.querySelector('#name').value.trim();
    if (!/^[A-Z]{4}$/.test(c)) return toast('Oda kodu 4 harf olmalı.');
    localStorage.kimTanirName = n;
    begin(c, 'player', n);
  };
  app.querySelector('#host').onclick = renderSetup;
}

function renderSetup() {
  if (!draft.name) draft.name = localStorage.kimTanirName ?? '';
  app.innerHTML = `
    <button class="link" id="back">← Geri</button>
    <h2>Soruları kendin için cevapla</h2>
    <p class="muted small">Her sorunun doğru cevabını işaretle. Soruları ve şıkları değiştirebilir, yenilerini ekleyebilirsin.</p>
    <label for="hname">Adın</label>
    <input id="hname" type="text" maxlength="20" value="${esc(draft.name)}">
    <div id="qs" style="margin-top:1.25rem">${draft.questions.map(qCard).join('')}</div>
    <button id="add" style="width:100%">+ Soru ekle</button>
    <button class="primary" id="open">Odayı aç</button>`;

  app.querySelector('#back').onclick = renderHome;
  app.querySelector('#hname').oninput = (e) => { draft.name = e.target.value; saveDraft(); };
  const qs = app.querySelector('#qs');
  // Yazarken yeniden çizmiyoruz ki imleç kaybolmasın; yalnızca taslağı güncelliyoruz.
  qs.oninput = (e) => {
    const i = Number(e.target.closest('.qcard').dataset.i);
    const q = draft.questions[i];
    if (e.target.name === 'q') q.q = e.target.value;
    else if (e.target.type === 'radio') { q.answer = Number(e.target.value); e.target.closest('.qcard').classList.remove('missing'); }
    else q.options[Number(e.target.dataset.o)] = e.target.value;
    saveDraft();
  };
  qs.onclick = (e) => {
    if (!e.target.matches('[data-del]')) return;
    draft.questions.splice(Number(e.target.closest('.qcard').dataset.i), 1);
    saveDraft();
    renderSetup();
  };
  app.querySelector('#add').onclick = () => {
    draft.questions.push({ q: '', options: ['', '', '', ''], answer: null });
    saveDraft();
    renderSetup();
    qs.lastElementChild?.scrollIntoView({ block: 'center' });
  };
  app.querySelector('#open').onclick = () => {
    draft.name = draft.name.trim();
    if (!draft.name) return toast('Adını yaz.');
    // Boş şıkları at; şık silinince işaretli cevabın sırası kaymasın diye cevabı metinle eşleştir.
    const ready = draft.questions.map((q) => {
      const chosen = q.answer == null ? null : q.options[q.answer]?.trim();
      const options = q.options.map((o) => o.trim()).filter(Boolean);
      return { q: q.q.trim(), options, answer: chosen ? options.indexOf(chosen) : -1 };
    });
    const same = (q) => new Set(q.options.map((o) => o.toLocaleLowerCase('tr'))).size !== q.options.length;
    const bad = ready.findIndex((q) => !q.q || q.options.length < 2 || q.answer < 0 || same(q));
    if (!ready.length) return toast('En az bir soru ekle.');
    if (bad >= 0) {
      const card = app.querySelectorAll('.qcard')[bad];
      card.classList.add('missing');
      card.scrollIntoView({ block: 'center' });
      return toast(`${bad + 1}. soruda eksik var: soru, birbirinden farklı en az iki şık ve işaretli bir cevap gerekli.`);
    }
    draft.questions = ready;
    saveDraft();
    localStorage.kimTanirName = draft.name;
    const code = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => CODE_LETTERS[b % CODE_LETTERS.length]).join('');
    begin(code, 'host', draft.name);
  };
}

function qCard(q, i) {
  const opts = [0, 1, 2, 3].map((o) => `
    <div class="opt">
      <input type="radio" name="a${i}" value="${o}" aria-label="${o + 1}. şık doğru cevap" ${q.answer === o ? 'checked' : ''}>
      <input type="text" data-o="${o}" maxlength="120" placeholder="${o + 1}. şık" value="${esc(q.options[o] ?? '')}">
    </div>`).join('');
  return `
    <div class="qcard" data-i="${i}">
      <div class="head"><span>${i + 1}. soru</span><button class="link" data-del>Sil</button></div>
      <input class="qtext" type="text" name="q" maxlength="120" placeholder="Sorunu yaz" value="${esc(q.q)}" aria-label="${i + 1}. soru">
      <div class="opts">${opts}</div>
    </div>`;
}

// Rengi sunucu verir (src/game.js COLORS ile aynı sayıda), kişi yeniden bağlansa da değişmez.
const AVATAR_COLORS = ['#f2b05e', '#7fa8d9', '#94c273', '#eba3c3', '#ab92da', '#62bdb3', '#e8876b', '#d2bd5c'];
let answeredBefore = new Set(); // yalnızca yeni cevaplayanın avatarı zıplasın

// mark: soru açıkken kim cevapladı, kim düşünüyor göster.
function players(list, mark) {
  if (!list.length) return '<p class="muted">Henüz kimse yok. Linki paylaş.</p>';
  const items = list.map((p) => {
    const state = !mark ? '' : p.answered ? `done ${answeredBefore.has(p.name) ? '' : 'pop'}` : 'wait';
    return `<li class="av ${state} ${p.online ? '' : 'off'} ${p.you ? 'you' : ''}" style="--av:${AVATAR_COLORS[p.color]}">
      <span class="dot" aria-hidden="true">${esc([...p.name][0].toLocaleUpperCase('tr'))}</span>
      <span class="nm">${esc(p.name)}${p.you ? ' (sen)' : ''}</span>${mark ? `<span class="sr">${p.answered ? 'cevapladı' : 'düşünüyor'}</span>` : ''}
    </li>`;
  });
  answeredBefore = new Set(mark ? list.filter((p) => p.answered).map((p) => p.name) : []);
  return `<ul class="avatars">${items.join('')}</ul>`;
}

function board(list) {
  return `<ol class="board">${list.map((p) => `<li class="${p.you ? 'you' : ''}"><span>${esc(p.name)}</span><span>${p.score}</span></li>`).join('')}</ol>`;
}

function render() {
  const s = state;
  const host = s.isHost;
  if (s.phase === 'lobby') {
    const link = `${location.origin}/?oda=${session.code}`;
    app.innerHTML = `
      <p class="muted">Oda kodu</p>
      <p class="code">${session.code}</p>
      ${host ? `<button id="share" style="width:100%">Davet linkini paylaş</button>` : `<p><b>${esc(s.hostName)}</b> oyunu başlatınca sorular gelecek.</p>`}
      <h2 style="margin-top:2rem">Oyuncular (${s.players.length})</h2>
      ${players(s.players)}
      ${host ? `<button class="primary" id="start" ${s.players.length ? '' : 'disabled'}>Başlat · ${s.total} soru</button>` : ''}
      <button class="link" id="leave">Odadan çık</button>`;
    app.querySelector('#share')?.addEventListener('click', async () => {
      const text = `${s.hostName} kendisi hakkında sorular hazırladı. Kim daha iyi tanıyor, gel görelim.`;
      if (navigator.share) return navigator.share({ title: 'Kim Tanır?', text, url: link }).catch(() => {});
      await navigator.clipboard.writeText(link);
      toast('Link kopyalandı.');
    });
    app.querySelector('#start')?.addEventListener('click', () => send({ t: 'start' }));
  } else if (s.phase === 'question' || s.phase === 'reveal') {
    const reveal = s.phase === 'reveal';
    const picked = s.yourPick != null;
    const choices = s.question.options.map((o, i) => `
      <button class="choice ${s.yourPick === i ? 'mine' : ''} ${reveal && s.answer === i ? 'right' : ''}" data-c="${i}" ${host || picked || reveal ? 'disabled' : ''}>
        ${esc(o)}${reveal ? `<span class="who">${s.picks[i].length ? esc(s.picks[i].join(', ')) : '&nbsp;'}</span>` : ''}
      </button>`).join('');
    let foot;
    if (reveal) {
      const right = s.yourPick === s.answer;
      const last = s.index + 1 >= s.total;
      foot = `${host ? '' : `<p><b>${picked ? (right ? 'Bildin!' : 'Bilemedin.') : 'Bu soruyu kaçırdın.'}</b></p>`}
        ${board(s.players)}
        ${host ? `<button class="primary" id="next">${last ? 'Sonuçları göster' : 'Sonraki soru'}</button>` : `<p class="muted">${esc(s.hostName)} sonraki soruya geçecek.</p>`}`;
    } else {
      const here = s.players.filter((p) => p.online);
      const done = here.filter((p) => p.answered).length;
      foot = host
        ? `<p class="muted">${done}/${here.length} kişi cevapladı.</p><button class="primary" id="reveal">Cevabı göster</button>`
        : `<p class="muted">${picked ? 'Cevabın alındı. Diğerleri bekleniyor…' : `${esc(s.hostName)} sence ne cevap verdi?`}</p>`;
    }
    app.innerHTML = `
      <p class="progress">${s.index + 1} / ${s.total} · ${esc(s.hostName)} soruyor</p>
      <h2>${esc(s.question.q)}</h2>
      ${reveal ? '' : players(s.players, true)}
      <div class="choices ${reveal ? 'reveal' : picked ? 'locked' : ''}">${choices}</div>
      ${foot}`;
    app.querySelector('.choices').onclick = (e) => {
      const b = e.target.closest('.choice');
      if (b && !b.disabled) send({ t: 'pick', choice: Number(b.dataset.c) });
    };
    app.querySelector('#reveal')?.addEventListener('click', () => send({ t: 'reveal' }));
    app.querySelector('#next')?.addEventListener('click', () => send({ t: 'next' }));
  } else if (s.phase === 'end') {
    const top = s.players[0]?.score ?? 0;
    const winners = s.players.filter((p) => p.score === top && top > 0).map((p) => esc(p.name));
    app.innerHTML = `
      <p class="muted">${esc(s.hostName)} hakkında en çok bilen</p>
      <p class="winner">${winners.length ? winners.join(' ve ') : 'Kimse bilemedi'}</p>
      ${board(s.players)}
      ${host ? '<button class="primary" id="again">Aynı sorularla tekrar oyna</button>' : ''}
      ${host ? '<button class="link" id="new">Yeni oyun kur</button>' : '<button class="link" id="leave">Çık</button>'}`;
    app.querySelector('#again')?.addEventListener('click', () => send({ t: 'start' }));
    app.querySelector('#new')?.addEventListener('click', () => { leave(); renderSetup(); });
  }
  app.querySelector('#leave')?.addEventListener('click', () => leave());
}

if (session) begin(session.code, session.role, session.name);
else renderHome();
