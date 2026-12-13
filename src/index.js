import * as G from './game.js';

export default {
  async fetch(request, env) {
    const m = new URL(request.url).pathname.match(/^\/ws\/([A-Z]{4})$/);
    if (!m) return env.ASSETS.fetch(request);
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket bekleniyor', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(request);
  },
};

// Her oda bir Durable Object: oyun durumu bellekte, bağlantılar açık kaldıkça yaşar.
// shortcut: oda boşalıp nesne kapanınca oyun silinir; kalıcı odalar istenirse ctx.storage'a yaz.
// DurableObject sınıfından türetilmiyor: yalnızca fetch kullanıyoruz, böylece Node testleri de yükleyebiliyor.
export class Room {
  game = null;
  sockets = new Map(); // ws -> kişi kimliği

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    server.addEventListener('message', (e) => this.onMessage(server, e.data));
    server.addEventListener('close', () => this.drop(server));
    server.addEventListener('error', () => this.drop(server));
    return new Response(null, { status: 101, webSocket: client });
  }

  drop(ws) {
    if (!this.sockets.delete(ws)) return;
    this.revealIfAllPicked(); // kalanların hepsi cevapladıysa çıkan kişiyi beklemeyelim
    this.broadcast();
  }

  revealIfAllPicked() {
    if (this.game && G.allPicked(this.game, this.online())) G.reveal(this.game);
  }

  online() {
    return [...new Set(this.sockets.values())];
  }

  send(ws, msg) {
    try { ws.send(JSON.stringify(msg)); } catch { this.sockets.delete(ws); }
  }

  broadcast() {
    if (!this.game) return;
    const online = this.online();
    for (const [ws, id] of this.sockets) this.send(ws, { t: 'state', ...G.view(this.game, id, online) });
  }

  onMessage(ws, raw) {
    let msg;
    try { msg = JSON.parse(String(raw).slice(0, 64_000)); } catch { return; }
    const id = typeof msg.id === 'string' ? msg.id.slice(0, 64) : null;
    const known = this.sockets.get(ws);
    const fail = (text) => this.send(ws, { t: 'error', text });

    if (msg.t === 'host') {
      const name = G.cleanName(msg.name);
      const questions = G.parseQuestions(msg.questions);
      if (!id || !name || !questions) return fail('Sorular eksik ya da hatalı.');
      if (this.game && this.game.hostId !== id) return fail('Bu oda kodu kullanımda, sayfayı yenileyip yeniden dene.');
      this.game ??= G.newGame(id, name, questions); // aynı ev sahibi yeniden bağlanırsa oyun sürer
      this.sockets.set(ws, id);
      return this.broadcast();
    }
    if (msg.t === 'join') {
      if (!this.game) return fail('Böyle bir oda yok. Kodu kontrol et.');
      const name = G.cleanName(msg.name);
      if (!id || !name) return fail('Bir isim yaz.');
      if (id !== this.game.hostId) {
        const err = G.join(this.game, id, name, this.online());
        if (err) return fail(err);
      }
      this.sockets.set(ws, id);
      return this.broadcast();
    }
    if (!known || !this.game) return;
    const isHost = known === this.game.hostId;

    if (msg.t === 'pick') {
      G.pick(this.game, known, msg.choice);
      this.revealIfAllPicked();
    } else if (isHost && msg.t === 'start') {
      const err = G.start(this.game);
      if (err) return fail(err);
    } else if (isHost && msg.t === 'reveal') G.reveal(this.game);
    else if (isHost && msg.t === 'next') G.next(this.game);
    else return;
    this.broadcast();
  }
}
