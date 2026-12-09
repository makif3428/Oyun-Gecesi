// "Göz Kararı" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → soru → cevap → soru … → bitti
// Herkes aynı anda bir sayı tahmin eder. Doğruya ne kadar yakınsa o kadar puan (en fazla 1000), tam bilen +200 bonus.
// Yıl sorularında puan yıl farkına göre (40 yıl ve üstü 0), diğerlerinde oransal yakınlığa göre (3 kat ve üstü sapma 0).

import { karistir } from '../yardim.js';
import { SORULAR, KATEGORILER } from './goz-sorular.js?v=1';

export const BILGI = {
  id: 'goz',
  ad: 'Göz Kararı',
  simge: '🎯',
  renk: '#ff9d6b',
  enAz: 1,
  enCok: 8,
  aciklama: 'Bilmiyorsan göz kararı söyle! Doğruya en yakın olan kazanır.',
};

export { KATEGORILER };
export const SORU_SAYILARI = [5, 10, 20];
export const SURELER = [15, 30, 45];
const HAZIRLIK_MS = 2500;
export const TAM = 1000;
export const BONUS = 200;
const YIL_ARALIK = 40;
const ORAN_ARALIK = Math.log(3);
const TAM_ORAN = Math.log(1.01);

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { kategoriler: Object.keys(KATEGORILER), soruSayisi: 10, sure: 30 },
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

export function basla(s, oyuncular, simdi = Date.now()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  const havuz = [];
  SORULAR.forEach((q, i) => { if (s.ayar.kategoriler.includes(q.kategori)) havuz.push(i); });
  // Daha önce sorulanları sona at: art arda oyunlarda aynı sorular gelmesin
  const sorulan = new Set(s.sorulan || []);
  const yeni = karistir(havuz.filter((i) => !sorulan.has(i)));
  const eski = karistir(havuz.filter((i) => sorulan.has(i)));
  const secilen = [...yeni, ...eski].slice(0, Math.min(s.ayar.soruSayisi, havuz.length));
  Object.assign(s, {
    oyuncular: oyuncular.map((o) => o.id),
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    puan: Object.fromEntries(oyuncular.map((o) => [o.id, 0])),
    tamSayisi: Object.fromEntries(oyuncular.map((o) => [o.id, 0])),
    sorular: secilen,
    sorulan: [...sorulan, ...secilen].slice(-100),
    no: -1,
    gecmis: [],
  });
  sonrakiSoru(s, simdi);
}

export function mevcutSoru(s) {
  return SORULAR[s.sorular[s.no]];
}

function sonrakiSoru(s, simdi) {
  s.no += 1;
  if (s.no >= s.sorular.length) { s.faz = 'bitti'; return; }
  s.faz = 'soru';
  s.cevaplar = {};
  s.baslangic = simdi + HAZIRLIK_MS;
  s.bitis = s.baslangic + s.ayar.sure * 1000;
}

export function cevapla(s, id, sayi, simdi = Date.now()) {
  if (s.faz !== 'soru') return false;
  if (!s.oyuncular.includes(id)) throw new Error('Bu oyuna sonradan katıldın, izliyorsun.');
  if (s.cevaplar[id] !== undefined) return false; // ilk cevap geçerli
  if (simdi < s.baslangic) throw new Error('Soru daha açılmadı.');
  if (simdi > s.bitis + 500) throw new Error('Süre doldu.');
  if (typeof sayi !== 'number' || !Number.isFinite(sayi) || sayi < 0) throw new Error('Geçerli bir sayı yaz.');
  s.cevaplar[id] = sayi;
  if (s.oyuncular.every((o) => s.cevaplar[o] !== undefined)) cevabiGoster(s);
}

// Tahminin puanı: { puan, tam }
export function puanla(q, t) {
  if (t === undefined || t === null) return { puan: 0, tam: false };
  if (q.tip === 'yil') {
    const fark = Math.abs(t - q.cevap);
    const tam = fark === 0;
    return { puan: Math.round(TAM * Math.max(0, 1 - fark / YIL_ARALIK)) + (tam ? BONUS : 0), tam };
  }
  if (t <= 0) return { puan: 0, tam: false };
  const r = Math.abs(Math.log(t / q.cevap));
  const tam = r <= TAM_ORAN;
  return { puan: Math.round(TAM * Math.max(0, 1 - r / ORAN_ARALIK)) + (tam ? BONUS : 0), tam };
}

function cevabiGoster(s) {
  const q = mevcutSoru(s);
  const kazanc = {};
  for (const id of s.oyuncular) {
    const p = puanla(q, s.cevaplar[id]);
    kazanc[id] = p.puan;
    s.puan[id] += p.puan;
    if (p.tam) s.tamSayisi[id] += 1;
  }
  s.gecmis.push({ i: s.sorular[s.no], cevaplar: { ...s.cevaplar }, kazanc });
  s.son = { kazanc };
  s.faz = 'cevap';
}

export function sureBitti(s, simdi = Date.now()) {
  if (s.faz !== 'soru' || simdi < s.bitis) return false;
  cevabiGoster(s);
}

export function devam(s, simdi = Date.now()) {
  if (s.faz !== 'cevap') return false;
  sonrakiSoru(s, simdi);
}

export function siralama(s) {
  return [...s.oyuncular].sort((a, b) => s.puan[b] - s.puan[a]);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}

// "85,7" · "1.400" · "1.400,5" · "40075" → sayı (Türkçe yazım)
export function sayiOku(metin) {
  let t = String(metin).trim().replace(/\s/g, '');
  if (!t) return NaN;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  if (!/^\d+(\.\d+)?$/.test(t)) return NaN;
  return Number(t);
}

export function sayiYaz(n) {
  return Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 3 });
}
