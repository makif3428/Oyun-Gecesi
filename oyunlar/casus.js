// "Casus Kim?" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → konusma → oylama → (tahmin) → sonuc → (yeni tur: konusma …)
// Herkes aynı gizli kelimeyi görür, sadece casus görmez.
// Oylamada casus tek başına en çok oyu alırsa yakalanır ama son bir şansı vardır:
// kelimeyi 8 seçenek arasından bilirse yine kazanır.
// Puan: casus kaçarsa ya da kelimeyi bilirse casus +2; yakalanıp bilemezse diğer herkes +1.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { KATEGORILER } from './casus-kelimeler.js?v=3';

export const BILGI = {
  id: 'casus',
  ad: 'Casus Kim?',
  simge: '🕵️',
  renk: '#7bdff2',
  enAz: 3,
  enCok: 8,
  aciklama: 'Herkes gizli kelimeyi bilir, biri hariç. Casusu bulun!',
};

export const SURELER = [3, 5, 8];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { kategori: 'karisik', sure: 5 }, puan: {}, turNo: 0, sonKelimeler: [] };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar' && s.faz !== 'sonuc') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular, simdi = suan()) {
  if (s.faz !== 'ayar' && s.faz !== 'sonuc') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('Casus için en az 3 kişi gerekli.');

  const katId = s.ayar.kategori === 'karisik'
    ? karistir(Object.keys(KATEGORILER))[0]
    : s.ayar.kategori;
  const liste = KATEGORILER[katId].kelimeler;
  const adaylar = liste.filter((k) => !s.sonKelimeler.includes(k));
  const kelime = karistir(adaylar.length ? adaylar : liste)[0];
  const secenekler = karistir([kelime, ...karistir(liste.filter((k) => k !== kelime)).slice(0, 7)]);
  const katilimcilar = oyuncular.map((o) => o.id);

  for (const id of katilimcilar) s.puan[id] ??= 0;
  Object.assign(s, {
    faz: 'konusma',
    turNo: s.turNo + 1,
    katilimcilar,
    kisiler: { ...(s.kisiler || {}), ...Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])) },
    kategori: katId,
    kelime,
    secenekler,
    casus: karistir(katilimcilar)[0],
    ilkSoran: karistir(katilimcilar)[0],
    bitis: simdi + s.ayar.sure * 60000,
    oylar: {},
    sonuc: null,
    sonKelimeler: [...s.sonKelimeler, kelime].slice(-10),
  });
}

export function oylamayaGec(s) {
  if (s.faz !== 'konusma') return false;
  s.faz = 'oylama';
}

export function oyVer(s, id, hedef, mevcutlar) {
  if (s.faz !== 'oylama') throw new Error('Oylama kapandı.');
  if (!s.katilimcilar.includes(id)) throw new Error('Bu turda izleyicisin.');
  if (hedef === id) throw new Error('Kendine oy veremezsin 🙂');
  if (!s.katilimcilar.includes(hedef)) throw new Error('Geçersiz oy.');
  if (s.oylar[id] === hedef) return false;
  s.oylar[id] = hedef;
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && !s.oylar[k]);
  if (bekleyen.length === 0) say(s);
}

export function oySayilari(s) {
  const sayi = {};
  for (const h of Object.values(s.oylar)) sayi[h] = (sayi[h] || 0) + 1;
  return sayi;
}

export function say(s) {
  if (s.faz !== 'oylama') return false;
  const sayi = oySayilari(s);
  const enCok = Math.max(0, ...Object.values(sayi));
  const liderler = Object.keys(sayi).filter((k) => sayi[k] === enCok);
  const yakalandi = enCok > 0 && liderler.length === 1 && liderler[0] === s.casus;
  if (yakalandi) {
    s.faz = 'tahmin';
    s.sonuc = { yakalandi: true, secilen: liderler[0] };
  } else {
    s.puan[s.casus] += 2;
    s.sonuc = { yakalandi: false, secilen: liderler.length === 1 ? liderler[0] : null, berabere: liderler.length > 1 };
    s.faz = 'sonuc';
  }
}

export function tahminEt(s, id, kelime) {
  if (s.faz !== 'tahmin') return false;
  if (id !== s.casus) throw new Error('Tahmini sadece casus yapar.');
  const dogru = kelime === s.kelime;
  if (dogru) s.puan[s.casus] += 2;
  else for (const k of s.katilimcilar) if (k !== s.casus) s.puan[k] += 1;
  Object.assign(s.sonuc, { tahmin: kelime, dogru });
  s.faz = 'sonuc';
}

// Yakalanan casus çevrimdışı ya da odadan çıkmış: tahmin yanlış sayılır.
// tur: düğmeye basıldığı andaki s.bitis (eski turdan kalan basış yeni tura işlemesin)
export function tahminiGec(s, tur) {
  if (s.faz !== 'tahmin' || s.bitis !== tur) return false;
  for (const k of s.katilimcilar) if (k !== s.casus) s.puan[k] += 1;
  Object.assign(s.sonuc, { dogru: false, kacti: true });
  s.faz = 'sonuc';
}

// Casus kazandı mı?
export function casusKazandi(s) {
  return s.sonuc && (!s.sonuc.yakalandi || s.sonuc.dogru);
}
