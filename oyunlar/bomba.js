// "Bomba" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → tur → patladi → tur … → bitti
// Her turda bir kategori çıkar. Bomba elindeyken kategoriye uyan bir şeyi yüksek sesle söylersin ve
// "Söyledim" diyerek bombayı sıradakine atarsın. Bomba 10–120 saniye arası gizli, rastgele bir anda patlar.
// Mod "can": elinde patlayan bir can kaybeder, canı biten elenir, son kalan kazanır.
// Mod "puan": elinde patlayan bir ceza puanı alır, tur sayısı dolunca en az cezası olan kazanır.

import { karistir } from '../yardim.js';
import { KATEGORILER } from './bomba-kategoriler.js?v=1';

export const BILGI = {
  id: 'bomba',
  ad: 'Bomba',
  simge: '💣',
  renk: '#ec5a45',
  enAz: 2,
  enCok: 8,
  aciklama: 'Kategoriye uyan bir şey söyle, bombayı at. Elinde patlamasın!',
};

export const CANLAR = [2, 3, 5];
export const TURLAR = [5, 10, 15];
export const EN_AZ_SN = 10;
export const EN_COK_SN = 120;
const HAZIRLIK_MS = 3000;

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { mod: 'can', can: 3, tur: 10 },
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

function rastgele(n) {
  const c = globalThis.crypto;
  if (c?.getRandomValues) { const k = new Uint32Array(1); c.getRandomValues(k); return k[0] % n; }
  return Math.floor(Math.random() * n);
}

export function basla(s, oyuncular, simdi = Date.now()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('Bomba için en az 2 kişi gerekli.');
  const sira = karistir(oyuncular.map((o) => o.id));
  Object.assign(s, {
    faz: 'tur',
    sira,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    can: Object.fromEntries(sira.map((id) => [id, s.ayar.can])),
    ceza: Object.fromEntries(sira.map((id) => [id, 0])),
    turNo: 0,
    kullanilan: [],
    gecmis: [],
    kazananlar: null,
  });
  turBaslat(s, sira[rastgele(sira.length)], simdi);
}

export const oyunda = (s, id) => s.sira.includes(id) && (s.ayar.mod !== 'can' || s.can[id] > 0);
export const kalanlar = (s) => s.sira.filter((id) => oyunda(s, id));

function turBaslat(s, ilk, simdi) {
  if (s.kullanilan.length >= KATEGORILER.length - 3) s.kullanilan = [];
  const bos = [];
  for (let i = 0; i < KATEGORILER.length; i++) if (!s.kullanilan.includes(i)) bos.push(i);
  const kat = bos[rastgele(bos.length)];
  s.kullanilan.push(kat);
  const sure = (EN_AZ_SN + rastgele(EN_COK_SN - EN_AZ_SN + 1)) * 1000;
  Object.assign(s, {
    faz: 'tur',
    turNo: s.turNo + 1,
    kategori: kat,
    elde: ilk,
    baslangic: simdi + HAZIRLIK_MS,
    patlama: simdi + HAZIRLIK_MS + sure,
    atis: 0,
    patlayan: null,
  });
}

// Oturma sırasında id'den sonraki, hâlâ oyunda olan kişi
function sonraki(s, id) {
  const n = s.sira.length;
  const i = s.sira.indexOf(id);
  for (let j = 1; j <= n; j++) {
    const aday = s.sira[(i + j) % n];
    if (oyunda(s, aday)) return aday;
  }
  return id;
}

// Bombayı elinde tutan "söyledim" der, bomba sıradakine geçer.
export function at(s, id, simdi = Date.now()) {
  if (s.faz !== 'tur') throw new Error('Bomba şu an kimsede değil.');
  if (s.elde !== id) return false; // başkasına geçmiş, sessizce yok say
  if (simdi < s.baslangic) throw new Error('Daha başlamadı, bekle!');
  if (simdi >= s.patlama) { patla(s, simdi); return; }
  s.elde = sonraki(s, id);
  s.atis += 1;
}

export function patla(s, simdi = Date.now()) {
  if (s.faz !== 'tur' || simdi < s.patlama) return false;
  const id = s.elde;
  s.patlayan = id;
  if (s.ayar.mod === 'can') s.can[id] = Math.max(0, s.can[id] - 1);
  else s.ceza[id] += 1;
  s.gecmis.push({ tur: s.turNo, kategori: s.kategori, patlayan: id, atis: s.atis, sure: Math.round((s.patlama - s.baslangic) / 1000) });
  s.faz = bittiMi(s) ? 'bitti' : 'patladi';
  if (s.faz === 'bitti') s.kazananlar = kazananlar(s);
}

function bittiMi(s) {
  if (s.ayar.mod === 'can') return kalanlar(s).length <= 1;
  return s.turNo >= s.ayar.tur;
}

export function kazananlar(s) {
  if (s.ayar.mod === 'can') return kalanlar(s);
  const enAz = Math.min(...s.sira.map((id) => s.ceza[id]));
  return s.sira.filter((id) => s.ceza[id] === enAz);
}

// Yeni tur: bomba, patlayanın yanındakinden (elendiyse sıradaki kalandan) başlar.
export function sonrakiTur(s, simdi = Date.now()) {
  if (s.faz !== 'patladi') return false;
  const ilk = oyunda(s, s.patlayan) ? s.patlayan : sonraki(s, s.patlayan);
  turBaslat(s, ilk, simdi);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}
