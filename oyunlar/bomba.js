// "Bomba" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → tur → patladi → tur … → bitti
// Oyun başında bir kategori seçilir ve oyun boyunca aynı kalır (söylenen tekrar söylenemez, iş giderek zorlaşır).
// Bomba elindeyken kategoriye uyan bir şeyi yüksek sesle söylersin, "Söyledim" deyip sıradakine atarsın.
// Bomba 10–120 saniye arası gizli, rastgele bir anda patlar. Elinde patlayan bir can kaybeder;
// canı biten elenir, son kalan kazanır. Kategoriyi sadece oda kurucusu değiştirebilir.
//
// Kopan oyuncu: sıra bağlı olmayana verilmez. Bomba elindeyken kopan kısa süre beklenir, sonra bomba sıradaki
// bağlı kişiye geçer ve kopan can kaybetmez. Bağlı tek oyuncu kalırsa bomba durur (s.durdu = kalan ms),
// biri dönünce sürer. "mevcut" hep odada ve bağlı olan kimliklerdir; bunu ekran bilir, motora o verir.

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
const EN_AZ_KALAN_MS = 5000; // kopandan bomba devralan kişiye en az bu kadar süre kalsın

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

export function basla(s, oyuncular, simdi = suan(), mevcut = oyuncular.map((o) => o.id)) {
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
  const adaylar = baglilar(s, mevcut);
  const ilkler = adaylar.length ? adaylar : sira;
  bombayiKur(s, ilkler[rastgele(ilkler.length)], simdi);
}

export const oyunda = (s, id) => s.sira.includes(id) && s.can[id] > 0;
export const kalanlar = (s) => s.sira.filter((id) => oyunda(s, id));
export const baglilar = (s, mevcut) => kalanlar(s).filter((id) => mevcut.includes(id));

function bombayiKur(s, ilk, simdi) {
  const sure = (EN_AZ_SN + rastgele(EN_COK_SN - EN_AZ_SN + 1)) * 1000;
  Object.assign(s, {
    faz: 'tur',
    elde: ilk,
    baslangic: simdi + HAZIRLIK_MS,
    patlama: simdi + HAZIRLIK_MS + sure,
    atis: 0,
    patlayan: null,
    durdu: null,
    oncesi: 0, // durup yeniden başladıysa daha önce geçen süre (ms)
    gecis: (s.gecis || 0) + 1,
  });
}

// Oturma sırasında id'den sonraki, hâlâ oyunda ve bağlı olan kişi
function sonraki(s, id, mevcut = s.sira) {
  const n = s.sira.length;
  const i = s.sira.indexOf(id);
  for (let j = 1; j <= n; j++) {
    const aday = s.sira[(i + j) % n];
    if (oyunda(s, aday) && mevcut.includes(aday)) return aday;
  }
  return id;
}

const buYaDaSonraki = (s, id, mevcut) => (oyunda(s, id) && mevcut.includes(id) ? id : sonraki(s, id, mevcut));

function ikiKisiGerek(s, mevcut) {
  if (baglilar(s, mevcut).length < 2) throw new Error('Devam için en az iki oyuncu bağlı olmalı.');
}

// Bombayı elinde tutan "söyledim" der, bomba sıradakine geçer.
export function at(s, id, simdi = suan(), mevcut = s.sira) {
  if (s.faz !== 'tur' || s.durdu != null) throw new Error('Bomba şu an kimsede değil.');
  if (s.elde !== id) return false; // başkasına geçmiş, sessizce yok say
  if (simdi < s.baslangic) throw new Error('Daha başlamadı, bekle!');
  const yalniz = !baglilar(s, mevcut).some((o) => o !== id);
  if (simdi >= s.patlama && !yalniz) return patla(s, simdi, mevcut);
  s.elde = yalniz ? sonraki(s, id) : sonraki(s, id, mevcut);
  s.atis += 1;
  if (yalniz) durdur(s, simdi); // atacak bağlı kimse yok
}

function durdur(s, simdi) {
  s.durdu = Math.max(0, s.patlama - simdi);
  s.oncesi = (s.oncesi || 0) + Math.max(0, Math.min(simdi, s.patlama) - s.baslangic);
  s.gecis = (s.gecis || 0) + 1;
}

// Kopan oyuncu yüzünden ne yapılmalı? 'surdur' | 'durdur' | 'gecir' | null
// yeniKopan: daha bekleme süresi dolmamış kopanlar.
export function kopanIcin(s, mevcut, yeniKopan, simdi = suan()) {
  if (s.faz !== 'tur') return null;
  const bagli = baglilar(s, mevcut).length;
  if (s.durdu != null) return bagli >= 2 ? 'surdur' : null;
  const doldu = simdi >= s.patlama;
  if (bagli < 2) return doldu || bagli + baglilar(s, yeniKopan).length < 2 ? 'durdur' : null;
  if (mevcut.includes(s.elde)) return null;
  // Patlama anı geldiyse beklenmez: kopan can kaybetmesin
  return doldu || !yeniKopan.includes(s.elde) ? 'gecir' : null;
}

// gecisNo: ekranda görülen geçiş. Birçok telefon birlikte yazarsa ilki işler, ötekiler boşa düşer.
export function kopaniGecir(s, gecisNo, mevcut, yeniKopan, simdi = suan()) {
  if (s.gecis !== gecisNo) return false;
  const is = kopanIcin(s, mevcut, yeniKopan, simdi);
  if (!is) return false;
  if (is === 'durdur') { durdur(s, simdi); return; }
  s.elde = buYaDaSonraki(s, s.elde, mevcut);
  if (is === 'surdur') {
    s.baslangic = simdi + HAZIRLIK_MS;
    s.patlama = s.baslangic + Math.max(s.durdu, EN_AZ_KALAN_MS);
    s.durdu = null;
  } else {
    s.patlama = Math.max(s.patlama, simdi + EN_AZ_KALAN_MS);
  }
  s.gecis = (s.gecis || 0) + 1;
}

export function patla(s, simdi = suan(), mevcut = s.sira) {
  if (s.faz !== 'tur' || s.durdu != null || simdi < s.patlama) return false;
  if (!mevcut.includes(s.elde) || baglilar(s, mevcut).length < 2) return false; // bkz. kopanIcin
  const id = s.elde;
  s.patlayan = id;
  s.patlamaNo += 1;
  s.can[id] = Math.max(0, s.can[id] - 1);
  s.gecmis.push({ no: s.patlamaNo, kategori: s.kategori, patlayan: id, atis: s.atis, sure: Math.round((s.patlama - s.baslangic + (s.oncesi || 0)) / 1000) });
  if (kalanlar(s).length <= 1) {
    s.faz = 'bitti';
    s.kazananlar = kalanlar(s);
  } else {
    s.faz = 'patladi';
  }
}

// Aynı kategoriyle devam: bomba patlayandan (elendiyse ya da koptuysa yanındakinden) başlar.
export function devam(s, simdi = suan(), mevcut = s.sira) {
  if (s.faz !== 'patladi') return false;
  ikiKisiGerek(s, mevcut);
  bombayiKur(s, buYaDaSonraki(s, s.patlayan, mevcut), simdi);
}

// Bağlı tek oyuncu kaldıysa ve ötekiler dönmeyecekse: oyun onun kazanmasıyla biter.
export function beklemedenBitir(s, mevcut) {
  if (s.faz !== 'patladi' && !(s.faz === 'tur' && s.durdu != null)) return false;
  const bagli = baglilar(s, mevcut);
  if (bagli.length > 1) return false;
  s.faz = 'bitti';
  s.kazananlar = bagli.length ? bagli : kalanlar(s);
}

// Masa "kategori bitti" derse sadece oda kurucusu değiştirir. Bomba yeniden kurulur, kimse can kaybetmez.
export function kategoriDegistir(s, kim, kurucu, secim = RASTGELE, simdi = suan(), mevcut = s.sira) {
  if (s.faz !== 'tur' && s.faz !== 'patladi') return false;
  if (kim !== kurucu) throw new Error('Kategoriyi sadece oda kurucusu değiştirebilir.');
  ikiKisiGerek(s, mevcut);
  s.kategori = kategoriSec(secim, s.kategori);
  bombayiKur(s, buYaDaSonraki(s, s.faz === 'tur' ? s.elde : s.patlayan, mevcut), simdi);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}
