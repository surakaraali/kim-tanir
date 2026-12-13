# Kim Tanır?

Arkadaşların seni ne kadar tanıyor? Kendinle ilgili soruları cevapla, oda linkini paylaş; arkadaşların aynı anda tarayıcıdan senin cevaplarını tahmin etsin.

- Kayıt yok, kurulum yok: bir oda kodu ve bir isim yeter.
- Hazır sorularla başla ya da kendi sorularını yaz.
- Herkes cevaplayınca doğru cevap ve kimin neyi seçtiği görünür, sonda en çok bilen kazanır.

## Nasıl çalışır

Cloudflare Workers üzerinde: sayfalar `public/` klasöründen sunulur, her oda bir Durable Object'tir ve oyuncular ona WebSocket ile bağlanır. Oyun kuralları `src/game.js` içinde, ağdan bağımsız.

```bash
npm install
npm run dev    # http://127.0.0.1:8791
npm test
```
