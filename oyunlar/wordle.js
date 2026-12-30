// "Wordle" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → tur → turSonu → tur … → bitti
// Her turda herkese aynı gizli kelime gelir. Doğru harf doğru yerdeyse yeşil, kelimede var ama yeri yanlışsa sarı.
// Puan: az denemede bulan daha çok alır: (hak + 1 − deneme) × 100. Bulamayan 0.
// Puanlar eşitse, kelimeleri toplamda daha kısa sürede bulan önde olur.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { GIZLI } from './wordle-kelimeler.js?v=2';

export const BILGI = {
  id: 'wordle',
  ad: 'Wordle',
  simge: '🟩',
  renk: '#9fe3ad',
  enAz: 1,
  enCok: 8,
  aciklama: 'Gizli kelimeyi herkes aynı anda arar. Az denemede bulan kazanır!',
};

export const UZUNLUKLAR = [4, 5, 6];
export const HAKLAR = [5, 6, 7];
export const TURLAR = [3, 5, 10];
const HARF = /^[abcçdefgğhıijklmnoöprsştuüvyz]+$/;

const gizliListe = {};
function gizliler(n) {
  if (!gizliListe[n]) gizliListe[n] = GIZLI[n].split(' ');
  return gizliListe[n];
}

export const kucuk = (w) => String(w).replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase()
  .replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { uzunluk: 5, hak: 6, tur: 5 },
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular, simdi = suan()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  Object.assign(s, {
    oyuncular: oyuncular.map((o) => o.id),
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    puan: Object.fromEntries(oyuncular.map((o) => [o.id, 0])),
    sure: Object.fromEntries(oyuncular.map((o) => [o.id, 0])),
    turNo: 0,
    kullanilan: s.kullanilan || [],
    gecmis: [],
  });
  turBaslat(s, simdi);
}

function turBaslat(s, simdi) {
  const liste = gizliler(s.ayar.uzunluk);
  let bos = liste.filter((w) => !s.kullanilan.includes(w));
  if (!bos.length) { s.kullanilan = s.kullanilan.filter((w) => w.length !== s.ayar.uzunluk); bos = liste; }
  const kelime = karistir(bos)[0];
  s.kullanilan.push(kelime);
  if (s.kullanilan.length > 300) s.kullanilan = s.kullanilan.slice(-300);
  Object.assign(s, {
    faz: 'tur',
    turNo: s.turNo + 1,
    kelime,
    baslangic: simdi,
    tahminler: Object.fromEntries(s.oyuncular.map((id) => [id, []])),
    sonuc: {},
  });
}

// Wordle renkleri: 2 = yeşil (doğru yer), 1 = sarı (var ama yeri yanlış), 0 = gri (yok).
// Aynı harften birden fazla varsa, kelimedeki sayısından fazlası boyanmaz.
export function renkler(tahmin, kelime) {
  const t = [...tahmin];
  const k = [...kelime];
  const sonuc = t.map(() => 0);
  const kalan = {};
  t.forEach((h, i) => {
    if (h === k[i]) sonuc[i] = 2;
    else kalan[k[i]] = (kalan[k[i]] || 0) + 1;
  });
  t.forEach((h, i) => {
    if (sonuc[i] === 2) return;
    if (kalan[h] > 0) { sonuc[i] = 1; kalan[h] -= 1; }
  });
  return sonuc;
}

export function tahminEt(s, id, metin, simdi = suan()) {
  if (s.faz !== 'tur') throw new Error('Tur bitti.');
  if (!s.oyuncular.includes(id)) throw new Error('Bu oyuna sonradan katıldın, izliyorsun.');
  if (s.sonuc[id]) return false;
  const t = kucuk(metin).trim();
  if (t.length !== s.ayar.uzunluk) throw new Error(`Kelime ${s.ayar.uzunluk} harfli olmalı.`);
  if (!HARF.test(t)) throw new Error('Sadece harf kullanabilirsin.');
  const liste = s.tahminler[id];
  liste.push({ k: t, r: renkler(t, s.kelime) });
  if (t === s.kelime) {
    const ms = Math.max(0, simdi - s.baslangic);
    s.sonuc[id] = { cozdu: true, deneme: liste.length, ms, puan: (s.ayar.hak + 1 - liste.length) * 100 };
  } else if (liste.length >= s.ayar.hak) {
    s.sonuc[id] = { cozdu: false, deneme: liste.length, ms: 0, puan: 0 };
  }
  if (s.oyuncular.every((o) => s.sonuc[o])) turuBitir(s);
}

// Herkes bitirince kendiliğinden, takılan biri olursa kurucu bitirir.
export function turuBitir(s) {
  if (s.faz !== 'tur') return false;
  for (const id of s.oyuncular) {
    if (!s.sonuc[id]) s.sonuc[id] = { cozdu: false, deneme: s.tahminler[id].length, ms: 0, puan: 0 };
    s.puan[id] += s.sonuc[id].puan;
    if (s.sonuc[id].cozdu) s.sure[id] += s.sonuc[id].ms;
  }
  s.gecmis.push({ tur: s.turNo, kelime: s.kelime, sonuc: { ...s.sonuc } });
  s.faz = s.turNo >= s.ayar.tur ? 'bitti' : 'turSonu';
}

export function sonrakiTur(s, simdi = suan()) {
  if (s.faz !== 'turSonu') return false;
  turBaslat(s, simdi);
}

export function siralama(s) {
  return [...s.oyuncular].sort((a, b) => s.puan[b] - s.puan[a] || s.sure[a] - s.sure[b]);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}
