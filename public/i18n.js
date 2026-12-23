// Dil: önce linkteki ?l=en / ?l=tr (paylaşılan İngilizce link), sonra kişinin seçimi, yoksa tarayıcının dili.
// Ağaçlar dilden bağımsız: cevaplar şık sırasıyla tutulur.
if (location.pathname.startsWith('/en/')) { // İngilizce ağaç linki: dili al, adresi normale çevir
  localStorage.kimTanirLang = 'en';
  history.replaceState(null, '', location.pathname.slice(3));
}
const fromLink = new URLSearchParams(location.search).get('l');
if (fromLink === 'en' || fromLink === 'tr') localStorage.kimTanirLang = fromLink; // yenileyince de aynı dil kalsın
export const LANG = localStorage.kimTanirLang ?? (/^tr\b/i.test(navigator.language) ? 'tr' : 'en');
export const TR = LANG === 'tr';
export const L = (tr, en) => (TR ? tr : en);
export const NAME = L('Kim Tanır?', 'Who Knows Me?');

export function setLang(lang) {
  localStorage.kimTanirLang = lang;
  location.replace(location.pathname); // linkteki ?l= seçimi geri çevirmesin
}

// Sunucu hataları Türkçe gelir; İngilizcede burada çevrilir.
const ERRORS = {
  'İzin yok': 'Not allowed',
  'Biraz yavaşla, bir dakika sonra tekrar dene': 'Slow down a little, try again in a minute',
  'Bulunamadı': 'Not found',
  'Böyle bir ağaç yok': 'There is no such tree',
  'Geçersiz istek': 'Invalid request',
  'Adını yaz': 'Write your name',
  'Her soruya bir cevap seç': 'Pick an answer for every question',
  'Bu isim ağacın sahibinin, başka bir isim yaz': "That's the tree owner's name, write another one",
  'Bu ağaç doldu': 'This tree is full',
  'Bu isimde bir top zaten var, başka bir isim yaz': 'There is already an ornament with this name, write another one',
  'Bu isimle yarım kalmış bir top var': 'An unfinished ornament already has this name',
  'Geçersiz soru': 'Invalid question',
  'Geçersiz cevap': 'Invalid answer',
  'Bu soru zaten cevaplandı': 'This question was already answered',
  'Karşılaştırma oyunu bitirince açılır': 'The comparison opens when you finish the game',
};
export const serverError = (msg) => (TR ? msg || 'Bir şeyler ters gitti, tekrar dene.' : ERRORS[msg] ?? 'Something went wrong, try again');
