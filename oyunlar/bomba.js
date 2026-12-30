// "Bomba" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → tur → patladi → tur … → bitti
// Oyun başında bir kategori seçilir ve oyun boyunca aynı kalır (söylenen tekrar söylenemez, iş giderek zorlaşır).
// Bomba elindeyken kategoriye uyan bir şeyi yüksek sesle söylersin, "Söyledim" deyip sıradakine atarsın.
// Bomba 10–120 saniye arası gizli, rastgele bir anda patlar. Elinde patlayan bir can kaybeder;
// canı biten elenir, son kalan kazanır. Kategoriyi sadece oda kurucusu değiştirebilir.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { KATEGORILER } from './bomba-kategoriler.js?v=2';

export const BILGI = {
  id: 'bomba',
  ad: 'Bomba',
  simge: '💣',
  renk: '#ec5a45',
  enAz: 2,
  enCok: 8,
  aciklama: 'Kategoriye uyan bir şey söyle, bombayı at. Elinde patlamasın!',
};

export const CANLAR = [1, 2, 3, 5];
export const RASTGELE = -1;
export const EN_AZ_SN = 10;
export const EN_COK_SN = 120;
const HAZIRLIK_MS = 3000;

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { can: 3, kategori: RASTGELE },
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

function kategoriSec(secim, haric = null) {
  if (secim !== RASTGELE && KATEGORILER[secim]) return secim;
  let k;
  do k = rastgele(KATEGORILER.length); while (k === haric && KATEGORILER.length > 1);
  return k;
}

export function basla(s, oyuncular, simdi = suan()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('Bomba için en az 2 kişi gerekli.');
  const sira = karistir(oyuncular.map((o) => o.id));
  Object.assign(s, {
    faz: 'tur',
    sira,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    can: Object.fromEntries(sira.map((id) => [id, s.ayar.can])),
    kategori: kategoriSec(s.ayar.kategori),
    patlamaNo: 0,
    gecmis: [],
    kazananlar: null,
  });
  bombayiKur(s, sira[rastgele(sira.length)], simdi);
}

export const oyunda = (s, id) => s.sira.includes(id) && s.can[id] > 0;
export const kalanlar = (s) => s.sira.filter((id) => oyunda(s, id));

function bombayiKur(s, ilk, simdi) {
  const sure = (EN_AZ_SN + rastgele(EN_COK_SN - EN_AZ_SN + 1)) * 1000;
  Object.assign(s, {
    faz: 'tur',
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
export function at(s, id, simdi = suan()) {
  if (s.faz !== 'tur') throw new Error('Bomba şu an kimsede değil.');
  if (s.elde !== id) return false; // başkasına geçmiş, sessizce yok say
  if (simdi < s.baslangic) throw new Error('Daha başlamadı, bekle!');
  if (simdi >= s.patlama) { patla(s, simdi); return; }
  s.elde = sonraki(s, id);
  s.atis += 1;
}

export function patla(s, simdi = suan()) {
  if (s.faz !== 'tur' || simdi < s.patlama) return false;
  const id = s.elde;
  s.patlayan = id;
  s.patlamaNo += 1;
  s.can[id] = Math.max(0, s.can[id] - 1);
  s.gecmis.push({ no: s.patlamaNo, kategori: s.kategori, patlayan: id, atis: s.atis, sure: Math.round((s.patlama - s.baslangic) / 1000) });
  if (kalanlar(s).length <= 1) {
    s.faz = 'bitti';
    s.kazananlar = kalanlar(s);
  } else {
    s.faz = 'patladi';
  }
}

// Aynı kategoriyle devam: bomba patlayandan (elendiyse yanındakinden) başlar.
export function devam(s, simdi = suan()) {
  if (s.faz !== 'patladi') return false;
  const ilk = oyunda(s, s.patlayan) ? s.patlayan : sonraki(s, s.patlayan);
  bombayiKur(s, ilk, simdi);
}

// Masa "kategori bitti" derse sadece oda kurucusu değiştirir. Bomba yeniden kurulur, kimse can kaybetmez.
export function kategoriDegistir(s, kim, kurucu, secim = RASTGELE, simdi = suan()) {
  if (s.faz !== 'tur' && s.faz !== 'patladi') return false;
  if (kim !== kurucu) throw new Error('Kategoriyi sadece oda kurucusu değiştirebilir.');
  s.kategori = kategoriSec(secim, s.kategori);
  const ilk = s.faz === 'tur' ? s.elde : (oyunda(s, s.patlayan) ? s.patlayan : sonraki(s, s.patlayan));
  bombayiKur(s, ilk, simdi);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}
