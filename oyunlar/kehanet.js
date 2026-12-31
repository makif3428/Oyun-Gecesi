// "2027 Kehanetleri" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → yaz → tahmin (kart kart) → acilis (tur sonu) → (yeni tur) yaz → … → bitti
// Her turda herkese gizlice bir hedef düşer, onun için "2027'de …" kehaneti yazar. Kehanetler
// karışık sırayla tek tek gelir; herkes kimin yazdığını tahmin eder. Yazan da bir isme dokunur
// (ekranı onu ele vermesin diye), ama o dokunuş sayılmaz. Yazarlar ve puanlar tur sonunda hep
// birlikte açılır: tek tek açılsaydı son yazarlar elemeyle bulunurdu.
// Az kişiyle yazarı bulmak çok kolay olacağı için desteye "Kristal Küre" kehanetleri karışır.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { IPUCLARI } from './kehanet-ipuclari.js?v=1';

export const BILGI = {
  id: 'kehanet',
  ad: '2027 Kehanetleri',
  simge: '🔮',
  renk: '#9fc8ff',
  enAz: 3,
  enCok: 8,
  aciklama: 'Masadakiler için gizlice 2027 kehaneti yaz, sonra hangisini kim yazmış bul!',
};

export const TUR_SECENEKLER = [1, 2, 3, 4];
export const YAZ_SURELERI = [60, 90, 120];
export const TAHMIN_SURELERI = [20, 30, 45];
export const GEC_PAYI = 3000;        // ms: süre bitince geç gelen yazı ve tahmin bu kadar beklenir
export const DOGRU_PUANI = 2;        // yazarı bilen
export const KANDIRMA_PUANI = 1;     // yazara, onu bulamayan her tahminci için
export const GIZEM_PUANI = 1;        // yazara ek: kimse bulamadıysa
export const EN_COK_UZUNLUK = 100;
export const KURE = 'kure';          // Kristal Küre'nin yazar kimliği
const KURE_AYRILAN = 10;             // ipuçlarından bu kadarı o turda yalnız küreye kalır

// Turda oynayan kişi sayısına göre kürenin yazacağı kart: 3 ve altı herkese bir, 4 kişide iki.
export const kureAdedi = (kisi) => (kisi <= 3 ? kisi : kisi === 4 ? 2 : 0);
export const kartSayisi = (kisi) => kisi + kureAdedi(kisi);
// sn: tur sonu açılışı kendiliğinden geçmeden önce okunacak süre
export const acilisSuresi = (kart) => Math.min(90, 12 + 7 * kart);

// Yazıyı temizle: baştaki "2027'de" ekranda zaten var, iki kez yazılmasın.
// "2027 TL kazanacak" gibi yazılara dokunulmaz: yalnız ek ya da iki nokta varsa atılır.
export function temizle(metin) {
  const duz = String(metin ?? '').replace(/\s+/g, ' ').trim()
    .replace(/^2027(?:\s*['’]?\s*(?:y[ıi]l[ıi]nda|de|da)(?=[\s.,:…]|$)|\s*(?=[:…]))[\s.,:…]*/i, '');
  return harfler(duz).slice(0, EN_COK_UZUNLUK).join('').trim();
}

// Emoji ortadan bölünmesin diye görünen harflere ayır
function harfler(metin) {
  return typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('tr').segment(metin), (p) => p.segment)
    : Array.from(metin);
}

export const gecerliMi = (metin) => /[\p{L}\p{N}]/u.test(temizle(metin));

// Ekrandaki biçim herkesinkinde aynı olsun (küre belli olmasın): büyük harfle başlar, noktayla biter.
export function gosterim(metin) {
  let t = String(metin).replace(/'/g, '’').replace(/[\s.,;:!?…]+$/u, '');
  if (!/^\p{Ll}\p{L}*\p{Lu}/u.test(t)) { // "iPhone" gibi adlar olduğu gibi kalır
    t = t.replace(/^\p{Ll}/u, (h) => h.toLocaleUpperCase('tr-TR'));
  }
  return t + '.';
}

// Herkesin telefonunda aynı çıkan karıştırma
function tohumluKaristir(liste, tohum) {
  let x = 2166136261;
  for (const h of tohum) x = Math.imul(x ^ h.charCodeAt(0), 16777619);
  const rastgele = () => {
    x = (x + 0x6d2b79f5) | 0;
    let y = Math.imul(x ^ (x >>> 15), 1 | x);
    y ^= y + Math.imul(y ^ (y >>> 7), 61 | y);
    return ((y ^ (y >>> 14)) >>> 0) / 4294967296;
  };
  const sonuc = [...liste];
  for (let i = sonuc.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [sonuc[i], sonuc[j]] = [sonuc[j], sonuc[i]];
  }
  return sonuc;
}

const ipucuSirasi = (s) => tohumluKaristir(IPUCLARI, `${s.no}-${s.tur}`);

// Bir oyuncuya önerilecek ipuçları. Kimsenin payı ötekiyle ya da kürenin payıyla çakışmaz.
export function onerilenler(s, id) {
  const yazar = yazarlar(s);
  const sira = yazar.indexOf(id);
  if (sira < 0) return [];
  return ipucuSirasi(s).slice(0, -KURE_AYRILAN)
    .filter((i) => !s.kullanilan.includes(i))
    .filter((_, i) => i % yazar.length === sira);
}

// Hamle yalnız ekranda görülen aşamaya işlesin: oyun, tur, kart ve faz birlikte.
export const asama = (s) => `${s.no}-${s.tur}-${s.sira}-${s.faz}`;

// ---------------------------------------------------------------- ayar
export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { turSayisi: 3, yazSure: 90, tahminSure: 30 } };
}

const GECERLI = { turSayisi: TUR_SECENEKLER, yazSure: YAZ_SURELERI, tahminSure: TAHMIN_SURELERI };

export function ayarla(s, degisiklik, kimId, kurucuId) {
  if (s.faz !== 'ayar') return false;
  if (kurucuId && kimId !== kurucuId) throw new Error('Ayarları oda kurucusu seçiyor.');
  for (const [k, v] of Object.entries(degisiklik)) {
    if (!GECERLI[k] || !GECERLI[k].includes(v)) throw new Error('Geçersiz ayar.');
    s.ayar[k] = v;
  }
}

// kim: { odada: odadaki kimlikler, beklenen: bağlı olan ya da yeni kopanlar }
export function basla(s, oyuncular, kimId, kurucuId, beklenen, simdi = suan()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  if (kurucuId && kimId !== kurucuId) throw new Error('Oyunu oda kurucusu başlatır.');
  if (oyuncular.length < BILGI.enAz) throw new Error(`En az ${BILGI.enAz} kişi gerekli.`);
  const secilen = oyuncular.slice(0, BILGI.enCok);
  const katilimcilar = secilen.map((o) => o.id);
  Object.assign(s, {
    no: simdi,
    katilimcilar,
    kisiler: Object.fromEntries(secilen.map((o) => [o.id, { ad: o.ad, renk: o.renk, ...(o.emoji ? { emoji: o.emoji } : {}) }])),
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    dogru: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    tur: -1,
    sira: 0,
    gorevler: {},
    gecmis: [],       // tahmini biten kehanetler
    kullanilan: [],   // kürenin kullandığı ipuçları
  });
  delete s.sebep;
  delete s.uyari;
  const odada = oyuncular.map((o) => o.id);
  turBaslat(s, { odada, beklenen: beklenen || odada }, simdi);
}

// Herkese kendisi olmayan bir hedef. Geçen turdaki hedef tekrarlanmaz (2 kişi kalmadıkça),
// mümkünse eski turlardakiler de.
export function hedefDagit(kisiler, gecmisGorevler = []) {
  let eniyi = null;
  let enAzCeza = Infinity;
  for (let deneme = 0; deneme < 300 && enAzCeza > 0; deneme++) {
    const hedefler = karistir(kisiler);
    if (hedefler.some((h, i) => h === kisiler[i])) continue;
    let ceza = 0;
    gecmisGorevler.forEach((g, t) => {
      const agirlik = t === gecmisGorevler.length - 1 ? 1000 : 1;
      kisiler.forEach((k, i) => { if (g[k] === hedefler[i]) ceza += agirlik; });
    });
    if (ceza < enAzCeza) { enAzCeza = ceza; eniyi = hedefler; }
  }
  if (!eniyi) eniyi = [...kisiler.slice(1), kisiler[0]]; // hiç denk gelmezse sırayla
  return Object.fromEntries(kisiler.map((k, i) => [k, eniyi[i]]));
}

function turBaslat(s, kim, simdi) {
  const kalanlar = s.katilimcilar.filter((id) => kim.odada.includes(id));
  if (s.tur + 1 >= s.ayar.turSayisi) { bitir(s); return; }
  if (kalanlar.length < BILGI.enAz) {
    s.sebep = `Masada ${BILGI.enAz} kişiden az kaldı, oyun erken bitti.`;
    bitir(s);
    return;
  }
  s.tur += 1;
  s.sira = 0;
  s.eskiGorevler = s.tur === 0 ? [] : [...s.eskiGorevler, s.gorevler]; // önceki turlarda kim kime yazdı
  s.gorevler = hedefDagit(kalanlar, s.eskiGorevler);
  s.adaylar = kalanlar; // küre desteye girerse desteKur ekler
  s.yazilar = {};
  s.deste = [];
  s.oylar = {};
  s.tutar = {};
  s.faz = 'yaz';
  s.bitis = simdi + s.ayar.yazSure * 1000;
}

function bitir(s) {
  s.faz = 'bitti';
  delete s.bitis;
}

// ---------------------------------------------------------------- kim bekleniyor
// Turda oynayanlar: tur başında odada olanlar. Sonradan dönen o turu izler.
export const yazarlar = (s) => Object.keys(s.gorevler);
// Beklenen oyunculardan hiçbiri turda değilse "herkes bitirdi" sayılmaz, süre beklenir.
function hepsiVerdi(s, beklenen, alan) {
  const ilgili = yazarlar(s).filter((k) => beklenen.includes(k));
  return ilgili.length > 0 && ilgili.every((k) => alan[k] !== undefined);
}
export const yazmayanYok = (s, beklenen) => hepsiVerdi(s, beklenen, s.yazilar);
export const oyuYok = (s, beklenen) => hepsiVerdi(s, beklenen, s.oylar);

// ---------------------------------------------------------------- yaz
export function yaz(s, id, metin, anahtar, kim, simdi = suan()) {
  if (s.faz !== 'yaz' || asama(s) !== anahtar) return false;
  if (!s.gorevler[id]) throw new Error('Bu turda izleyicisin.');
  if (s.yazilar[id] !== undefined) return false; // ilk gönderim geçerli
  if (simdi > s.bitis + GEC_PAYI) return false;
  if (!gecerliMi(metin)) throw new Error('Bir kehanet yazmalısın 🙂');
  s.yazilar[id] = temizle(metin);
  if (yazmayanYok(s, kim.beklenen)) desteKur(s, kim, simdi);
}

// Kürenin kehanetleri: yalnız bu turda oynayanlar için, oyun boyunca tekrarsız,
// kimsenin yazdığıyla ve kimseye önerilenle çakışmadan.
function kureKartlari(s, hedefler) {
  const alinmis = new Set([...s.kullanilan, ...Object.values(s.yazilar)]);
  const bos = (liste) => liste.filter((i) => !alinmis.has(i));
  let havuz = bos(ipucuSirasi(s).slice(-KURE_AYRILAN));
  if (havuz.length < hedefler.length) havuz = bos(IPUCLARI);
  havuz = karistir(havuz).slice(0, hedefler.length);
  s.kullanilan.push(...havuz);
  return havuz.map((metin, i) => ({ yazan: KURE, hedef: hedefler[i], metin }));
}

function desteKur(s, kim, simdi) {
  const kartlar = yazarlar(s)
    .filter((id) => s.yazilar[id] !== undefined)
    .map((id) => ({ yazan: id, hedef: s.gorevler[id], metin: s.yazilar[id] }));
  if (!kartlar.length) { // kimse yazmadı: turu atla ve söyle
    const atlanan = s.tur + 1;
    turBaslat(s, kim, simdi);
    s.uyari = `${atlanan}. turda kimse yazmadı, tur atlandı.`;
    return;
  }
  delete s.uyari;
  const oynayan = yazarlar(s).filter((id) => s.yazilar[id] !== undefined || kim.beklenen.includes(id));
  const kure = kureKartlari(s, karistir(oynayan).slice(0, kureAdedi(oynayan.length)));
  if (kure.length) s.adaylar = [...s.adaylar, KURE];
  s.deste = karistir([...kartlar, ...kure]);
  s.sira = 0;
  tahmineGec(s, simdi);
}

function tahmineGec(s, simdi) {
  s.faz = 'tahmin';
  s.oylar = {};
  s.bitis = simdi + s.ayar.tahminSure * 1000;
}

// ---------------------------------------------------------------- tahmin
export const kart = (s) => s.deste[s.sira];

// Bir oyuncunun ekranındaki isimler: hedef ve kendisi dışındaki yazar adayları.
// Yazan için de aynı kuralla kurulur, ekranı diğerlerinden ayırt edilmez.
export function secenekler(s, id) {
  return s.adaylar.filter((a) => a !== kart(s).hedef && a !== id);
}

export function oyVer(s, id, aday, anahtar, kim, simdi = suan()) {
  if (s.faz !== 'tahmin' || asama(s) !== anahtar) return false;
  if (!s.gorevler[id]) throw new Error('Bu turda izleyicisin.');
  if (s.oylar[id] !== undefined) return false; // ilk tahmin geçerli
  if (!secenekler(s, id).includes(aday)) throw new Error('Böyle bir seçenek yok.');
  if (simdi > s.bitis + GEC_PAYI) return false;
  s.oylar[id] = aday;
  if (oyuYok(s, kim.beklenen)) kartiKapat(s, kim, simdi);
}

// Kartın sonucu saklanır ama puana tur sonunda eklenir. Oy vermeyen de "bulamadı" sayılır
// (bağlantısı kopuk olan sayılmaz).
function kartiKapat(s, kim, simdi) {
  const k = kart(s);
  const oylar = { ...s.oylar };
  delete oylar[k.yazan]; // yazanın göstermelik dokunuşu
  const tahminciler = yazarlar(s).filter((id) => id !== k.yazan && (oylar[id] !== undefined || kim.beklenen.includes(id)));
  const bilenler = tahminciler.filter((id) => oylar[id] === k.yazan);
  const kazanc = {};
  for (const id of bilenler) kazanc[id] = DOGRU_PUANI;
  if (k.yazan !== KURE && tahminciler.length) {
    const p = (tahminciler.length - bilenler.length) * KANDIRMA_PUANI + (bilenler.length ? 0 : GIZEM_PUANI);
    if (p) kazanc[k.yazan] = p;
  }
  s.gecmis.push({ ...k, tur: s.tur, oylar, tahminciler, kazanc, tutar: {} });
  if (s.sira + 1 < s.deste.length) { s.sira += 1; tahmineGec(s, simdi); } else acilisaGec(s, simdi);
}

// ---------------------------------------------------------------- tur sonu açılışı
export const turKartlari = (s) => s.gecmis.filter((g) => g.tur === s.tur);

function acilisaGec(s, simdi) {
  for (const g of turKartlari(s)) {
    for (const [id, p] of Object.entries(g.kazanc)) {
      s.puan[id] += p;
      if (g.oylar[id] === g.yazan) s.dogru[id] += 1;
    }
  }
  s.oylar = {};
  s.faz = 'acilis';
  s.bitis = simdi + acilisSuresi(s.deste.length) * 1000;
}

// "Tutar mı?" oyu: puansız, fikir değiştirilebilir.
export function tutarOyu(s, id, sira, tutar, anahtar) {
  if (s.faz !== 'acilis' || asama(s) !== anahtar) return false;
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  const g = turKartlari(s)[sira];
  if (!g || g.tutar[id] === !!tutar) return false;
  g.tutar[id] = !!tutar;
}

// ---------------------------------------------------------------- ilerleme
// Herkes bitirdiyse hemen, süre dolduysa geç payından sonra sıradaki aşamaya geçirir.
// Çok telefon aynı anda çağırsa da aşama anahtarı sayesinde yalnız biri işler.
export function ilerle(s, anahtar, kim, simdi = suan()) {
  if (s.faz === 'ayar' || s.faz === 'bitti' || asama(s) !== anahtar) return false;
  if (s.faz === 'yaz') {
    if (simdi < s.bitis + GEC_PAYI && !yazmayanYok(s, kim.beklenen)) return false;
    desteKur(s, kim, simdi);
  } else if (s.faz === 'tahmin') {
    if (simdi < s.bitis + GEC_PAYI && !oyuYok(s, kim.beklenen)) return false;
    kartiKapat(s, kim, simdi);
  } else {
    if (simdi < s.bitis) return false;
    turBaslat(s, kim, simdi);
  }
}

// Kurucu "devam" düğmesi: süre beklemeden
export function sonraki(s, anahtar, kim, simdi = suan()) {
  if (s.faz !== 'acilis' || asama(s) !== anahtar) return false;
  turBaslat(s, kim, simdi);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}

// ---------------------------------------------------------------- bitiş
export function siralama(s) {
  return [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]);
}

// Aynı puanlılar aynı sırayı alır (1, 1, 3 …)
export function siraNo(s, id) {
  return 1 + s.katilimcilar.filter((o) => s.puan[o] > s.puan[id]).length;
}

// Kişi kişi 2027: [{ id, kehanetler }]
export function kisiKehanetleri(s) {
  return s.katilimcilar.map((id) => ({ id, kehanetler: s.gecmis.filter((g) => g.hedef === id) }));
}
