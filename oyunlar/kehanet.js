// "2027 Kehanetleri" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → yaz → tahmin → acilis → tahmin → … → (yeni tur) yaz → … → bitti
// Her turda herkese gizlice bir hedef düşer, onun için "2027'de …" kehaneti yazar. Kehanetler
// karışık sırayla tek tek açılır; herkes kimin yazdığını tahmin eder. Yazan da bir isme dokunur
// (ekranı onu ele vermesin diye), ama o dokunuş sayılmaz.
// Üç kişide yazarı bulmak çok kolay olacağı için "Kristal Küre" de herkese birer kehanet yazar.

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
export const ACILIS_SURESI = 15;     // sn: yazar açıklanınca otomatik geçiş
export const DOGRU_PUANI = 2;        // yazarı bilen
export const KANDIRMA_PUANI = 1;     // yazara, onu bulamayan her tahminci için
export const GIZEM_PUANI = 1;        // yazara ek: kimse bulamadıysa
export const EN_COK_UZUNLUK = 100;
export const KURE = 'kure';          // Kristal Küre'nin yazar kimliği
export const KURE_SINIRI = 3;        // bu kadar ya da daha az kişi bağlıysa küre de yazar

// Yazıyı temizle: baştaki "2027'de" ekranda zaten var, iki kez yazılmasın.
export function temizle(metin) {
  return String(metin ?? '').replace(/\s+/g, ' ').trim()
    .replace(/^2027\s*(?:['’]\s*)?(?:y[ıi]l[ıi]nda|de|da)?(?=[\s.,:…]|$)[\s.,:…]*/i, '')
    .slice(0, EN_COK_UZUNLUK).trim();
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
    gecmis: [],       // açılmış kehanetler
    kullanilan: [],   // kürenin kullandığı ipuçları
  });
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
  if (s.tur + 1 >= s.ayar.turSayisi || kalanlar.length < BILGI.enAz) { bitir(s); return; }
  s.tur += 1;
  s.sira = 0;
  s.eskiGorevler = s.tur === 0 ? [] : [...s.eskiGorevler, s.gorevler]; // önceki turlarda kim kime yazdı
  s.gorevler = hedefDagit(kalanlar, s.eskiGorevler);
  s.kure = kalanlar.filter((id) => kim.beklenen.includes(id)).length <= KURE_SINIRI;
  s.adaylar = s.kure ? [...kalanlar, KURE] : kalanlar;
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
const yazarlar = (s) => Object.keys(s.gorevler);
export function yazmayanYok(s, beklenen) {
  return yazarlar(s).every((k) => !beklenen.includes(k) || s.yazilar[k] !== undefined);
}
export function oyuYok(s, beklenen) {
  return s.katilimcilar.every((k) => !beklenen.includes(k) || s.oylar[k] !== undefined);
}

// ---------------------------------------------------------------- yaz
export function yaz(s, id, metin, anahtar, kim, simdi = suan()) {
  if (s.faz !== 'yaz' || asama(s) !== anahtar) return false;
  if (!s.gorevler[id]) throw new Error('Bu turda izleyicisin.');
  if (s.yazilar[id] !== undefined) return false; // ilk gönderim geçerli
  if (simdi > s.bitis + 3000) return false;
  const temiz = temizle(metin);
  if (!/[\p{L}\p{N}]/u.test(temiz)) throw new Error('Bir kehanet yazmalısın 🙂');
  s.yazilar[id] = temiz;
  if (yazmayanYok(s, kim.beklenen)) desteKur(s, kim, simdi);
}

// Kürenin yazacağı kehanetler: oyun boyunca tekrar etmesin, kimsenin yazdığıyla çakışmasın.
function kureKartlari(s) {
  const hedefler = Object.values(s.gorevler);
  const alinmis = new Set([...s.kullanilan, ...Object.values(s.yazilar)]);
  const havuz = karistir(IPUCLARI.filter((i) => !alinmis.has(i))).slice(0, hedefler.length);
  s.kullanilan.push(...havuz);
  return havuz.map((metin, i) => ({ yazan: KURE, hedef: hedefler[i], metin }));
}

function desteKur(s, kim, simdi) {
  const kartlar = yazarlar(s)
    .filter((id) => s.yazilar[id] !== undefined)
    .map((id) => ({ yazan: id, hedef: s.gorevler[id], metin: s.yazilar[id] }));
  if (!kartlar.length) { turBaslat(s, kim, simdi); return; } // kimse yazmadı: turu atla
  s.deste = karistir(s.kure ? [...kartlar, ...kureKartlari(s)] : kartlar);
  s.sira = 0;
  tahmineGec(s, simdi);
}

function tahmineGec(s, simdi) {
  s.faz = 'tahmin';
  s.oylar = {};
  s.tutar = {};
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
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  if (s.oylar[id] !== undefined) return false; // ilk tahmin geçerli
  if (!secenekler(s, id).includes(aday)) throw new Error('Böyle bir seçenek yok.');
  if (simdi > s.bitis + 3000) return false;
  s.oylar[id] = aday;
  if (oyuYok(s, kim.beklenen)) acilisaGec(s, simdi);
}

function acilisaGec(s, simdi) {
  const k = kart(s);
  const oylar = { ...s.oylar };
  delete oylar[k.yazan]; // yazanın göstermelik dokunuşu
  const tahminciler = Object.keys(oylar);
  const bilenler = tahminciler.filter((id) => oylar[id] === k.yazan);
  const kazanc = {};
  for (const id of bilenler) { kazanc[id] = DOGRU_PUANI; s.dogru[id] += 1; }
  if (k.yazan !== KURE && tahminciler.length) {
    const p = (tahminciler.length - bilenler.length) * KANDIRMA_PUANI + (bilenler.length ? 0 : GIZEM_PUANI);
    if (p) kazanc[k.yazan] = p;
  }
  for (const [id, p] of Object.entries(kazanc)) s.puan[id] += p;
  s.gecmis.push({ ...k, tur: s.tur, oylar, kazanc, tutar: {} });
  s.faz = 'acilis';
  s.bitis = simdi + ACILIS_SURESI * 1000;
}

// ---------------------------------------------------------------- açılış
// "Tutar mı?" oyu: puansız, fikir değiştirilebilir.
export function tutarOyu(s, id, tutar, anahtar) {
  if (s.faz !== 'acilis' || asama(s) !== anahtar) return false;
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  const son = s.gecmis[s.gecmis.length - 1];
  if (son.tutar[id] === !!tutar) return false;
  son.tutar[id] = !!tutar;
}

function siradaki(s, kim, simdi) {
  if (s.sira + 1 < s.deste.length) { s.sira += 1; tahmineGec(s, simdi); } else turBaslat(s, kim, simdi);
}

// ---------------------------------------------------------------- ilerleme
// Süre dolduysa ya da beklenen herkes bitirdiyse sıradaki aşamaya geçirir.
// Çok telefon aynı anda çağırsa da aşama anahtarı sayesinde yalnız biri işler.
export function ilerle(s, anahtar, kim, simdi = suan()) {
  if (s.faz === 'ayar' || s.faz === 'bitti' || asama(s) !== anahtar) return false;
  if (s.faz === 'yaz') {
    if (simdi < s.bitis && !yazmayanYok(s, kim.beklenen)) return false;
    desteKur(s, kim, simdi);
  } else if (s.faz === 'tahmin') {
    if (simdi < s.bitis && !oyuYok(s, kim.beklenen)) return false;
    acilisaGec(s, simdi);
  } else {
    if (simdi < s.bitis) return false;
    siradaki(s, kim, simdi);
  }
}

// Kurucu "devam" düğmesi: süre beklemeden
export function sonraki(s, anahtar, kim, simdi = suan()) {
  if (s.faz !== 'acilis' || asama(s) !== anahtar) return false;
  siradaki(s, kim, simdi);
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
