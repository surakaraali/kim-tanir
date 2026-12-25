# Kim Tanır?

Yılbaşı ağacını kur, 20 soruyu kendin için cevapla, linki arkadaşlarına, sevgiline ya da ailene gönder. Üçünün de kendi 20 sorusu var. Onlar istedikleri zaman telefondan açıp senin cevaplarını tahmin eder; her 2 doğru cevapta topları ağacın bir dal yukarısına tırmanır. 20'de 20 bilen tepedeki yıldızın yanına ulaşır.

- Kayıt yok: ağacı kuran ve oynayan sadece adını yazar.
- Aynı anda oynamak gerekmez; ağaç kalıcıdır, kim nerede kaldıysa orada asılı durur.
- Sorular iki şıklı ve herkes için aynı (`public/questions.js`).

## Nasıl çalışır

Cloudflare Workers + D1. Sayfalar `public/` klasöründen sunulur (derleme adımı yok), API `src/index.js` içinde. Doğru cevaplar yalnızca sunucuda tutulur; her cevap sırayla ve bir kez kabul edilir.

```bash
npm install
npm run dev    # http://127.0.0.1:8791
npm test
```
