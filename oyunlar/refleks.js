// "Refleks Düellosu" oyun motoru.
//
// Her turda herkesin ekranı aynı rastgele bekleme süresinden sonra "BAS!" der.
// Süreyi her telefon KENDİSİ ölçer (dokunma anı - yeşil olma anı), sonra sadece sonucu gönderir.
// Böylece internet gecikmesi kimseyi dezavantajlı yapmaz.
// Tur tipleri: yesil (yeşil olunca bas), tuzak (arada kırmızı flaşlar var), hedef (beliren 🎯'ye dokun).
// Puan: 1. → 3, 2. → 2, 3. → 1. Erken basan ya da geç kalan puan alamaz.

import { karistir } from '../yardim.js';

export const BILGI = {
  id: 'refleks',
  ad: 'Refleks Düellosu',
  simge: '⚡',
  renk: '#9ef01a',
  enAz: 2,
  enCok: 8,
  aciklama: 'Ekran yeşile dönünce ilk kim dokunacak? Tuzaklara dikkat!',
};

export const TUR_SECENEKLER = [5, 8, 12];
export const TIPLER = {
  yesil: { ad: 'Yeşil', aciklama: 'Ekran yeşile dönünce dokun!' },
  tuzak: { ad: 'Tuzak', aciklama: 'Sadece YEŞİLDE dokun, kırmızı flaşlara kanma!' },
  hedef: { ad: 'Hedef', aciklama: '🎯 belirince tam üstüne dokun!' },
};
export const ZAMAN_ASIMI = 2500; // yeşilden sonra bu kadar ms içinde basmayan "geç kaldı"

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { turSayisi: 8 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli.');
  const katilimcilar = oyuncular.map((o) => o.id);
  // İlk tur hep "yeşil", sonra tipler karışık gelir
  const tipler = ['yesil'];
  while (tipler.length < s.ayar.turSayisi) tipler.push(...karistir(['yesil', 'tuzak', 'hedef']));
  Object.assign(s, {
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    tipler: tipler.slice(0, s.ayar.turSayisi),
    tur: 0,
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    gecmis: [],
  });
  turHazirla(s);
}

function turHazirla(s) {
  const tip = s.tipler[s.tur];
  const gecikme = Math.round(1800 + Math.random() * 3200);
  const tuzaklar = [];
  if (tip === 'tuzak') {
    const adet = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < adet; i++) tuzaklar.push(Math.round(gecikme * (0.2 + 0.6 * Math.random())));
    tuzaklar.sort((a, b) => a - b);
  }
  s.turBilgi = {
    id: Math.random().toString(36).slice(2, 9),
    tip,
    gecikme,
    tuzaklar,
    hedef: { x: Math.round(12 + Math.random() * 76), y: Math.round(14 + Math.random() * 72) },
  };
  s.sonuclar = {};
  s.faz = 'oyun';
}

// sonuc: { ms } ya da { durum: 'erken' | 'gec' }
export function sonucGonder(s, id, turId, sonuc, mevcutlar) {
  if (s.faz !== 'oyun' || s.turBilgi.id !== turId) return false;
  if (!s.katilimcilar.includes(id) || s.sonuclar[id]) return false;
  const ms = Number.isFinite(sonuc.ms) ? Math.max(60, Math.min(ZAMAN_ASIMI, Math.round(sonuc.ms))) : null;
  s.sonuclar[id] = ms !== null ? { ms } : { durum: sonuc.durum === 'erken' ? 'erken' : 'gec' };
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && !s.sonuclar[k]);
  if (bekleyen.length === 0) turBitir(s);
}

export function siralama(sonuclar) {
  return Object.entries(sonuclar)
    .filter(([, r]) => r.ms != null)
    .sort((a, b) => a[1].ms - b[1].ms)
    .map(([id]) => id);
}

export function turBitir(s) {
  if (s.faz !== 'oyun') return false;
  const sira = siralama(s.sonuclar);
  sira.forEach((id, i) => { s.puan[id] += Math.max(0, 3 - i); });
  s.gecmis.push({ tip: s.turBilgi.tip, sonuclar: { ...s.sonuclar } });
  s.faz = 'tursonu';
}

export function sonraki(s) {
  if (s.faz !== 'tursonu') return false;
  s.tur++;
  if (s.tur >= s.tipler.length) s.faz = 'bitti';
  else turHazirla(s);
}

export function istatistik(s) {
  const kisi = {};
  for (const id of s.katilimcilar) kisi[id] = { en: null, toplam: 0, adet: 0, erken: 0 };
  for (const g of s.gecmis) {
    for (const [id, r] of Object.entries(g.sonuclar)) {
      const k = kisi[id];
      if (!k) continue;
      if (r.ms != null) { k.toplam += r.ms; k.adet++; if (k.en === null || r.ms < k.en) k.en = r.ms; }
      if (r.durum === 'erken') k.erken++;
    }
  }
  for (const k of Object.values(kisi)) k.ort = k.adet ? Math.round(k.toplam / k.adet) : null;
  return kisi;
}
