// "Sessiz Sinema" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → (yaziliyor) → hazir → anlatim → turSonu → … → bitti
// İki takım sırayla anlatır. Her turda anlatıcı tek bir eseri konuşmadan anlatır, süre en fazla 60 saniye.
// Ne kadar çabuk bilinirse o kadar puan: ilk 20 sn 3, 20–40 sn 2, 40–60 sn 1. Bilinemezse 0.
// Eser ya hazır listeden gelir ya da karşı takım yazar (kurucu seçer).

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { takimim, takimlariDuzenle, karistirTakimlar, takimDegistir, siradakineGec } from './tabu.js?v=5';
import { ESERLER, TURLER } from './sessiz-eserler.js?v=3';

export { takimim, takimlariDuzenle, karistirTakimlar, takimDegistir };

export const BILGI = {
  id: 'sessiz',
  ad: 'Sessiz Sinema',
  simge: '🎬',
  renk: '#5b9cf0',
  enAz: 4,
  enCok: 8,
  aciklama: 'Konuşmadan anlat, takımın bilsin. Ne kadar çabuk, o kadar puan!',
};

export const SURE = 60;
export const HEDEFLER = [10, 15, 25];
export const TUR_SAYILARI = [3, 5, 8];
export const TAKIM_ADLARI = ['Kırmızı', 'Mavi'];
export { TURLER };

export function puanHesapla(saniye) {
  if (saniye <= 20) return 3;
  if (saniye <= 40) return 2;
  if (saniye <= SURE) return 1;
  return 0;
}

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { kaynak: 'kart', turler: Object.keys(TURLER), bitis: 'tur', hedef: 15, turSayisi: 3 },
    takimlar: [[], []],
    puan: [0, 0],
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function turDegistir(s, tur) {
  if (s.faz !== 'ayar') return false;
  const var_ = s.ayar.turler.includes(tur);
  if (var_ && s.ayar.turler.length === 1) throw new Error('En az bir tür seçili kalmalı.');
  s.ayar.turler = var_ ? s.ayar.turler.filter((t) => t !== tur) : [...s.ayar.turler, tur];
}

export function anlatici(s) {
  const t = s.takimlar[s.siraTakim];
  if (!t.length) return null;
  return t[s.anlaticiNo[s.siraTakim] % t.length];
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  takimlariDuzenle(s, oyuncular);
  if (s.takimlar[0].length < 2 || s.takimlar[1].length < 2) throw new Error('Her takımda en az 2 kişi olmalı.');
  Object.assign(s, {
    puan: [0, 0],
    siraTakim: Math.random() < 0.5 ? 0 : 1,
    anlaticiNo: [0, 0],
    turSayaci: [0, 0],
    turNo: 0,
    kullanilan: s.kullanilan || [],
    gecmis: [],
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    eser: null,
  });
  turaHazirla(s);
}

function turaHazirla(s) {
  s.eser = null;
  s.faz = s.ayar.kaynak === 'yazili' ? 'yaziliyor' : 'hazir';
  if (s.faz === 'hazir') eserCek(s);
}

function eserCek(s) {
  const havuz = [];
  ESERLER.forEach((e, i) => { if (s.ayar.turler.includes(e.tur) && !s.kullanilan.includes(i)) havuz.push(i); });
  if (!havuz.length) {
    s.kullanilan = s.kullanilan.filter((i) => !s.ayar.turler.includes(ESERLER[i].tur));
    ESERLER.forEach((e, i) => { if (s.ayar.turler.includes(e.tur)) havuz.push(i); });
  }
  const i = karistir(havuz)[0];
  s.kullanilan.push(i);
  s.eser = { ad: ESERLER[i].ad, tur: ESERLER[i].tur, yazan: null };
}

// Karşı takımdan biri anlatılacak eseri yazar
export function eserYaz(s, id, ad, tur) {
  if (s.faz !== 'yaziliyor') return false;
  if (takimim(s, id) !== 1 - s.siraTakim) throw new Error('Eseri karşı takım yazar.');
  const temiz = String(ad || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (temiz.length < 2) throw new Error('Anlatılacak şeyi yaz.');
  if (!TURLER[tur]) throw new Error('Türünü seç.');
  s.eser = { ad: temiz, tur, yazan: id };
  s.faz = 'hazir';
}

// Anlatıcı bağlı değilse (bkz. tabu.js). Takım değişirse eser de yeniden belirlenir.
export function anlaticiyiGec(s, beklenen, bagli) {
  if (s.faz !== 'hazir' && s.faz !== 'yaziliyor') return false;
  if (s.turNo !== beklenen.turNo || s.siraTakim !== beklenen.takim || anlatici(s) !== beklenen.anlatan) return false;
  if (bagli.includes(beklenen.anlatan)) return false;
  siradakineGec(s, bagli);
  if (oyunBittiMi(s)) s.faz = 'bitti';
  else if (s.siraTakim !== beklenen.takim) turaHazirla(s);
}

// Eseri yazacak takımdan kimse bağlı değilse hazır listeden verilir.
export function eseriUygulamaVersin(s, bagli) {
  if (s.faz !== 'yaziliyor' || s.takimlar[1 - s.siraTakim].some((id) => bagli.includes(id))) return false;
  s.faz = 'hazir';
  eserCek(s);
}

export function turuBaslat(s, id, simdi = suan()) {
  if (s.faz !== 'hazir') return false;
  if (id !== anlatici(s)) throw new Error('Turu anlatıcı başlatır.');
  s.faz = 'anlatim';
  s.turNo += 1;
  s.baslangic = simdi;
  s.bitis = simdi + SURE * 1000;
}

function turuKapat(s, bildi, saniye) {
  const takim = s.siraTakim;
  const puan = bildi ? puanHesapla(saniye) : 0;
  s.puan[takim] += puan;
  s.gecmis.push({ takim, anlatici: anlatici(s), eser: s.eser, bildi, saniye: bildi ? saniye : null, puan });
  s.turSayaci[takim] += 1;
  s.anlaticiNo[takim] += 1;
  s.faz = oyunBittiMi(s) ? 'bitti' : 'turSonu';
}

// Takım bildi: anlatıcı basar
export function bildiler(s, id, simdi = suan()) {
  if (s.faz !== 'anlatim') return false;
  if (id !== anlatici(s)) throw new Error('"Bildiler"e anlatıcı basar.');
  const saniye = Math.max(1, Math.ceil((simdi - s.baslangic) / 1000));
  if (saniye > SURE + 1) { turuKapat(s, false); return; }
  turuKapat(s, true, Math.min(saniye, SURE));
}

// Anlatıcı pes eder ya da süre biter
export function bilemediler(s, id) {
  if (s.faz !== 'anlatim') return false;
  if (id !== anlatici(s)) throw new Error('Pes etmeye anlatıcı karar verir.');
  turuKapat(s, false);
}

export function sureBitti(s, simdi = suan()) {
  if (s.faz !== 'anlatim' || simdi < s.bitis) return false;
  turuKapat(s, false);
}

function oyunBittiMi(s) {
  if (s.turSayaci[0] !== s.turSayaci[1]) return false; // iki takım eşit sayıda anlatsın
  if (s.ayar.bitis === 'puan') return Math.max(...s.puan) >= s.ayar.hedef && s.puan[0] !== s.puan[1];
  return s.turSayaci[0] >= s.ayar.turSayisi;
}

export function sonrakiTur(s, oyuncular) {
  if (s.faz !== 'turSonu') return false;
  takimlariDuzenle(s, oyuncular);
  s.kisiler = { ...s.kisiler, ...Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])) };
  s.siraTakim = 1 - s.siraTakim;
  turaHazirla(s);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
  s.puan = [0, 0];
}

export function kazanan(s) {
  if (s.puan[0] === s.puan[1]) return -1;
  return s.puan[0] > s.puan[1] ? 0 : 1;
}
