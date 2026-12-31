// "Palavra" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → yaz → oy → sonuc → yaz … → bitti
// Ekrana garip ama gerçek bir bilgi gelir, bir yeri boştur. Herkes inandırıcı bir yalan yazar,
// yalanlar ve gerçek karışık listelenir, herkes doğrusunu arar.
// Gerçeği bulan 2 puan, yalanına kanan her kişi için yazan 1 puan. Kimse kendi yalanına oy veremez.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { SORULAR } from './palavra-sorular.js?v=4';

export const BILGI = {
  id: 'palavra',
  ad: 'Palavra',
  simge: '🤥',
  renk: '#e07a9a',
  enAz: 3,
  enCok: 8,
  aciklama: 'Garip ama gerçek bir bilgi gelir, boşluğa herkes bir yalan yazar. Doğruyu bul, arkadaşını kandır!',
};

export const TUR_SECENEKLER = [5, 8, 12];
export const YAZ_SURELERI = [30, 45, 60];
export const OY_SURELERI = [20, 30, 45];
export const SONUC_SURESI = 30;        // sn: sonuç ekranında otomatik geçiş
export const YAZ_PUANI = 1;            // yalanına kanan her kişi için
export const DOGRU_PUANI = 2;
export const EN_AZ_SECENEK = 4;        // gerçek + en az 3 yalan (eksik kalırsa hazır sahtelerle tamamlanır)
export const EN_COK_UZUNLUK = 40;
export const UYARI_YASAK = 'Bu cevap olmaz, başka bir şey yaz 🙂';

// ---------------------------------------------------------------- metin yardımcıları
// Karşılaştırma için sadeleştir: büyük-küçük harf, Türkçe harf, şapka, noktalama ve boşluk yok sayılır.
export function sade(metin) {
  return String(metin ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// Ekranda gösterilecek biçim: herkesin yazısı aynı harf düzeninde (BÜYÜK), gerçek ele verilmesin.
export function bicim(metin) {
  let t = String(metin ?? '').trim().replace(/\s+/g, ' ');
  for (let onceki = ''; onceki !== t;) { onceki = t; t = t.replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2'); } // 1.500 = 1500
  return t.replace(/[.!?…,;:\s]+$/u, '').toLocaleUpperCase('tr-TR');
}

function mesafe(a, b) {
  if (a === b) return 0;
  let onceki = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const simdiki = [i];
    for (let j = 1; j <= b.length; j++) {
      simdiki[j] = Math.min(onceki[j] + 1, simdiki[j - 1] + 1, onceki[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    onceki = simdiki;
  }
  return onceki[b.length];
}

// İki sadeleştirilmiş yazı aynı şey mi (yazım hatası payıyla)? Rakam içerenlerde birebir olmalı.
function ayni(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (/\d/.test(a) || /\d/.test(b)) return false;
  const uzun = Math.max(a.length, b.length);
  if (uzun < 5) return false;
  return mesafe(a, b) <= (uzun >= 9 ? 2 : 1);
}

// Gerçek cevaba (ya da kabul edilen yazılışlarına) aynı ya da çok yakın mı?
export function gercegeYakin(soru, metin) {
  const y = sade(metin);
  if (!y) return false;
  for (const dogru of [soru.cevap, ...(soru.kabul || [])]) {
    const d = sade(dogru);
    if (ayni(y, d)) return true;
    if (/\d/.test(y) || /\d/.test(d)) continue;
    const [kisa, uzun] = y.length <= d.length ? [y, d] : [d, y];
    if (kisa.length >= 4 && uzun.includes(kisa) && kisa.length / uzun.length >= 0.6) return true;
  }
  return false;
}

export function soruAl(s) {
  return SORULAR[s.sorular[s.tur]];
}

// ---------------------------------------------------------------- ayar
export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { turSayisi: 8, yazSure: 45, oySure: 30 } };
}

const GECERLI = { turSayisi: TUR_SECENEKLER, yazSure: YAZ_SURELERI, oySure: OY_SURELERI };

export function ayarla(s, degisiklik, kimId, kurucuId) {
  if (s.faz !== 'ayar') return false;
  if (kurucuId && kimId !== kurucuId) throw new Error('Ayarları oda kurucusu seçiyor.');
  for (const [k, v] of Object.entries(degisiklik)) {
    if (!GECERLI[k] || !GECERLI[k].includes(v)) throw new Error('Geçersiz ayar.');
    s.ayar[k] = v;
  }
}

export function basla(s, oyuncular, kimId, kurucuId, simdi = suan()) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  if (kurucuId && kimId !== kurucuId) throw new Error('Oyunu oda kurucusu başlatır.');
  if (oyuncular.length < BILGI.enAz) throw new Error(`En az ${BILGI.enAz} kişi gerekli.`);
  const katilimcilar = oyuncular.slice(0, BILGI.enCok).map((o) => o.id);
  // Daha önce sorulanlar sona kalsın: art arda oyunlarda aynı sorular gelmesin
  const sorulan = new Set(s.sorulan || []);
  const hepsi = SORULAR.map((_, i) => i);
  const yeni = karistir(hepsi.filter((i) => !sorulan.has(i)));
  const eski = karistir(hepsi.filter((i) => sorulan.has(i)));
  const secilen = [...yeni, ...eski].slice(0, Math.min(s.ayar.turSayisi, SORULAR.length));
  Object.assign(s, {
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.slice(0, BILGI.enCok).map((o) => [o.id, { ad: o.ad, renk: o.renk, ...(o.emoji ? { emoji: o.emoji } : {}) }])),
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    sorular: secilen,
    sorulan: [...sorulan, ...secilen].slice(-200),
    tur: -1,
    gecmis: [],
  });
  turBaslat(s, simdi);
}

function turBaslat(s, simdi) {
  s.tur += 1;
  if (s.tur >= s.sorular.length) { s.faz = 'bitti'; delete s.bitis; return; }
  s.faz = 'yaz';
  s.yazilar = {};
  s.secenekler = [];
  s.oylar = {};
  s.bitis = simdi + s.ayar.yazSure * 1000;
}

// ---------------------------------------------------------------- yaz
// tur: ekranın çizildiği tur (bayat hamle gelirse sessizce yok sayılır).
// mevcutlar: şu an odada olan oyuncuların kimlikleri (taze taslaktan).
export function yaz(s, id, metin, tur, mevcutlar, simdi = suan()) {
  if (s.faz !== 'yaz' || s.tur !== tur) return false;
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  if (s.yazilar[id] !== undefined) return false; // ilk gönderim geçerli
  if (simdi > s.bitis + 3000) return false;
  const temiz = String(metin ?? '').trim().replace(/\s+/g, ' ').slice(0, EN_COK_UZUNLUK);
  if (!sade(temiz)) throw new Error('Bir şey yazmalısın 🙂');
  if (gercegeYakin(soruAl(s), temiz)) throw new Error(UYARI_YASAK);
  s.yazilar[id] = temiz;
  if (yazmayanYok(s, mevcutlar)) oyaGec(s, simdi);
}

function yazmayanYok(s, mevcutlar) {
  return s.katilimcilar.every((k) => !mevcutlar.includes(k) || s.yazilar[k] !== undefined);
}

function oyuYok(s, mevcutlar) {
  return s.katilimcilar.every((k) => !mevcutlar.includes(k) || s.oylar[k] !== undefined);
}

// Seçenekleri bir kez kur ve karıştır; herkes aynı sırayı görür.
function oyaGec(s, simdi) {
  const q = soruAl(s);
  const gruplar = []; // { anahtar, metin, yazanlar }
  for (const id of s.katilimcilar) {
    const m = s.yazilar[id];
    if (m === undefined) continue;
    const a = sade(m);
    const var_ = gruplar.find((g) => ayni(g.anahtar, a));
    if (var_) var_.yazanlar.push(id);
    else gruplar.push({ anahtar: a, metin: bicim(m), yazanlar: [id] });
  }
  const secenekler = gruplar.map((g) => ({ metin: g.metin, yazanlar: g.yazanlar, dogru: false, hazir: false }));
  secenekler.push({ metin: bicim(q.cevap), yazanlar: [], dogru: true, hazir: false });
  // Yeterli seçenek yoksa hazır sahte cevaplarla tamamla
  for (const sahte of karistir(q.sahte)) {
    if (secenekler.length >= EN_AZ_SECENEK) break;
    const a = sade(sahte);
    if (secenekler.some((o) => ayni(sade(o.metin), a))) continue;
    secenekler.push({ metin: bicim(sahte), yazanlar: [], dogru: false, hazir: true });
  }
  s.secenekler = karistir(secenekler);
  s.oylar = {};
  s.faz = 'oy';
  s.bitis = simdi + s.ayar.oySure * 1000;
}

// ---------------------------------------------------------------- oy
export function oyVer(s, id, secim, tur, mevcutlar, simdi = suan()) {
  if (s.faz !== 'oy' || s.tur !== tur) return false;
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  if (s.oylar[id] !== undefined) return false; // ilk oy geçerli
  if (!Number.isInteger(secim) || !s.secenekler[secim]) throw new Error('Böyle bir seçenek yok.');
  if (s.secenekler[secim].yazanlar.includes(id)) throw new Error('Kendi yalanına oy veremezsin 😄');
  if (simdi > s.bitis + 3000) return false;
  s.oylar[id] = secim;
  if (oyuYok(s, mevcutlar)) sonucaGec(s, simdi);
}

function sonucaGec(s, simdi) {
  const kazanc = Object.fromEntries(s.katilimcilar.map((id) => [id, 0]));
  for (const [id, secim] of Object.entries(s.oylar)) {
    const o = s.secenekler[secim];
    if (!o) continue;
    if (o.dogru) kazanc[id] += DOGRU_PUANI;
    else for (const yazan of o.yazanlar) kazanc[yazan] += YAZ_PUANI;
  }
  for (const id of s.katilimcilar) s.puan[id] += kazanc[id];
  s.gecmis.push({ soru: s.sorular[s.tur], secenekler: s.secenekler, oylar: { ...s.oylar }, kazanc });
  s.faz = 'sonuc';
  s.bitis = simdi + SONUC_SURESI * 1000;
}

// ---------------------------------------------------------------- ilerleme
// Süre dolduysa ya da (odadakilerin hepsi bittiyse) sıradaki aşamaya geçirir.
// Çok telefon aynı anda çağırsa da faz ve tur denetimi sayesinde yalnız biri işler.
export function ilerle(s, tur, faz, mevcutlar, simdi = suan()) {
  if (s.faz !== faz || s.tur !== tur) return false;
  if (faz === 'yaz') {
    if (simdi < s.bitis && !yazmayanYok(s, mevcutlar)) return false;
    oyaGec(s, simdi);
  } else if (faz === 'oy') {
    if (simdi < s.bitis && !oyuYok(s, mevcutlar)) return false;
    sonucaGec(s, simdi);
  } else if (faz === 'sonuc') {
    turBaslat(s, simdi);
  } else {
    return false;
  }
}

// Kurucu "sonraki" düğmesi: süre beklemeden
export function sonraki(s, tur, simdi = suan()) {
  if (s.faz !== 'sonuc' || s.tur !== tur) return false;
  turBaslat(s, simdi);
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}

// ---------------------------------------------------------------- istatistik
export function siralama(s) {
  return [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]);
}

// Sıra numarası: aynı puanlılar aynı sırayı alır (1, 1, 3 …)
export function siraNo(s, id) {
  return 1 + s.katilimcilar.filter((o) => s.puan[o] > s.puan[id]).length;
}

// Oyuncu başına: doğru bulduğu, kandırdığı kişi sayısı, kendisinin kandığı yalan sayısı
export function istatistik(s) {
  const st = Object.fromEntries(s.katilimcilar.map((id) => [id, { dogru: 0, kandirdi: 0, kandi: 0 }]));
  for (const g of s.gecmis) {
    for (const [id, secim] of Object.entries(g.oylar)) {
      const o = g.secenekler[secim];
      if (!o || !st[id]) continue;
      if (o.dogru) st[id].dogru += 1;
      else {
        st[id].kandi += 1;
        for (const y of o.yazanlar) if (st[y]) st[y].kandirdi += 1;
      }
    }
  }
  return st;
}

// En iyi palavracı ve en kolay kanan (en az 1 olmalı; beraberlikte hepsi)
export function unvanlar(s) {
  const st = istatistik(s);
  const ids = s.katilimcilar;
  const enCok = (alan) => {
    const m = Math.max(0, ...ids.map((id) => st[id][alan]));
    return m > 0 ? { sayi: m, kisiler: ids.filter((id) => st[id][alan] === m) } : null;
  };
  return { palavraci: enCok('kandirdi'), kanan: enCok('kandi'), st };
}
