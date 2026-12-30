// "Bilgi Yarışması" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → soru → cevap → soru … → bitti
// Kurucu bir ya da birden fazla kategori ve zorluk (kolay/orta/zor) seçer, sorular karışık gelir. Herkes aynı anda 4 şıktan birini seçer.
// Doğru cevap 500 puan + hız bonusu (en fazla 500): ne kadar çabuk, o kadar çok. Yanlış ya da boş 0.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { SORULAR, KATEGORILER, ZORLUKLAR } from './bilgi-sorular.js?v=6';

export const BILGI = {
  id: 'bilgi',
  ad: 'Bilgi Yarışması',
  simge: '🧠',
  renk: '#5fc0a8',
  enAz: 1,
  enCok: 8,
  aciklama: 'Herkes aynı anda cevaplar. Doğru ve hızlı olan kazanır!',
};

export { KATEGORILER, ZORLUKLAR };
export const SORU_SAYILARI = [10, 15, 20];
export const SURELER = [15, 20, 30];
const HAZIRLIK_MS = 2500;
export const TABAN = 500;
export const HIZ = 500;

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { kategoriler: Object.keys(KATEGORILER), zorluklar: Object.keys(ZORLUKLAR), soruSayisi: 10, sure: 20 },
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function kategoriDegistir(s, k) {
  if (s.faz !== 'ayar') return false;
  const var_ = s.ayar.kategoriler.includes(k);
  if (var_ && s.ayar.kategoriler.length === 1) throw new Error('En az bir kategori seçili kalmalı.');
  s.ayar.kategoriler = var_ ? s.ayar.kategoriler.filter((x) => x !== k) : [...s.ayar.kategoriler, k];
}

export function zorlukDegistir(s, z) {
  if (s.faz !== 'ayar') return false;
  const liste = s.ayar.zorluklar || Object.keys(ZORLUKLAR);
  const var_ = liste.includes(z);
  if (var_ && liste.length === 1) throw new Error('En az bir zorluk seçili kalmalı.');
  s.ayar.zorluklar = var_ ? liste.filter((x) => x !== z) : [...liste, z];
}

function uygun(ayar, q) {
  return ayar.kategoriler.includes(q.kategori) && (ayar.zorluklar || Object.keys(ZORLUKLAR)).includes(q.zorluk);
}

export function havuzSayisi(ayar) {
  return SORULAR.filter((q) => uygun(ayar, q)).length;
}

export function basla(s, oyuncular, simdi = suan()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  const havuz = [];
  SORULAR.forEach((q, i) => { if (uygun(s.ayar, q)) havuz.push(i); });
  // Daha önce sorulanları sona at: art arda oyunlarda aynı sorular gelmesin
  const sorulan = new Set(s.sorulan || []);
  const yeni = karistir(havuz.filter((i) => !sorulan.has(i)));
  const eski = karistir(havuz.filter((i) => sorulan.has(i)));
  const secilen = [...yeni, ...eski].slice(0, Math.min(s.ayar.soruSayisi, havuz.length));
  Object.assign(s, {
    oyuncular: oyuncular.map((o) => o.id),
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    puan: Object.fromEntries(oyuncular.map((o) => [o.id, 0])),
    dogruSayisi: Object.fromEntries(oyuncular.map((o) => [o.id, 0])),
    sorular: secilen.map((i) => ({ i, siklar: karistir([SORULAR[i].dogru, ...SORULAR[i].yanlis]) })),
    sorulan: [...sorulan, ...secilen].slice(-120),
    no: -1,
    gecmis: [],
  });
  sonrakiSoru(s, simdi);
}

export function mevcutSoru(s) {
  const q = s.sorular[s.no];
  return { ...SORULAR[q.i], siklar: q.siklar };
}

function sonrakiSoru(s, simdi) {
  s.no += 1;
  if (s.no >= s.sorular.length) { s.faz = 'bitti'; return; }
  s.faz = 'soru';
  s.cevaplar = {};
  s.baslangic = simdi + HAZIRLIK_MS;
  s.bitis = s.baslangic + s.ayar.sure * 1000;
}

// Odadaki bağlı oyuncuların hepsi cevapladı mı? (mevcutlar: beklenecek kimlikler)
export function herkesBitti(s, mevcutlar = s.oyuncular) {
  return Object.keys(s.cevaplar).length > 0
    && s.oyuncular.every((o) => !mevcutlar.includes(o) || s.cevaplar[o] !== undefined);
}

export function cevapla(s, id, sik, mevcutlar = s.oyuncular, simdi = suan()) {
  if (s.faz !== 'soru') return false;
  if (!s.oyuncular.includes(id)) throw new Error('Bu oyuna sonradan katıldın, izliyorsun.');
  if (s.cevaplar[id]) return false; // ilk cevap geçerli
  if (simdi < s.baslangic) throw new Error('Soru daha açılmadı.');
  if (simdi > s.bitis + 500) throw new Error('Süre doldu.');
  if (sik < 0 || sik > 3) return false;
  s.cevaplar[id] = { sik, ms: Math.max(0, Math.min(simdi, s.bitis) - s.baslangic) };
  if (herkesBitti(s, mevcutlar)) cevabiGoster(s);
}

export function puanHesapla(ms, sureSn) {
  const oran = Math.max(0, 1 - ms / (sureSn * 1000));
  return TABAN + Math.round(HIZ * oran);
}

function cevabiGoster(s) {
  const q = mevcutSoru(s);
  const dogruSik = q.siklar.indexOf(q.dogru);
  const kazanc = {};
  for (const id of s.oyuncular) {
    const c = s.cevaplar[id];
    if (c && c.sik === dogruSik) {
      kazanc[id] = puanHesapla(c.ms, s.ayar.sure);
      s.puan[id] += kazanc[id];
      s.dogruSayisi[id] += 1;
    } else kazanc[id] = 0;
  }
  s.gecmis.push({ i: s.sorular[s.no].i, dogruSik, cevaplar: { ...s.cevaplar }, kazanc });
  s.son = { dogruSik, kazanc };
  s.faz = 'cevap';
}

// Süre dolduysa ya da beklenecek kimse kalmadıysa cevabı açar
export function sureBitti(s, mevcutlar = s.oyuncular, simdi = suan()) {
  if (s.faz !== 'soru' || (simdi < s.bitis && !herkesBitti(s, mevcutlar))) return false;
  cevabiGoster(s);
}

export function devam(s, simdi = suan()) {
  if (s.faz !== 'cevap') return false;
  sonrakiSoru(s, simdi);
}

export function siralama(s) {
  return [...s.oyuncular].sort((a, b) => s.puan[b] - s.puan[a]);
}

// Sıra numarası: aynı puanlılar aynı sırayı alır (1, 1, 3 …)
export function siraNo(s, id) {
  return 1 + s.oyuncular.filter((o) => s.puan[o] > s.puan[id]).length;
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}
