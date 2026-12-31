// "Beni Ne Kadar Tanıyorsun?" oyun motoru. DOM yok, ağ yok: sadece kurallar.
// Fonksiyonlar oyun durumunu (s) yerinde değiştirir. false dönerse "değişiklik yok" demektir.
//
// Akış: ayar → (cevap → sonuc) × soru sayısı → bitti
// Her soruda sıradaki kişi "hedef" olur ve kendi cevabını verir,
// diğerleri onun ne seçtiğini tahmin eder. Doğru tahmin = +1 puan.

import { karistir } from '../yardim.js';
import { SORULAR } from './tanis-sorular.js?v=6';

export const BILGI = {
  id: 'tanis',
  ad: 'Beni Ne Kadar Tanıyorsun?',
  simge: '💞',
  renk: '#ff6b9d',
  enAz: 2,
  enCok: 8,
  aciklama: 'Sırayla biri kendini anlatır, diğerleri onun cevabını tahmin eder.',
};

export const KISI_BASI_SECENEKLER = [3, 5, 8];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { kategori: 'karisik', kisiBasi: 5 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli. Kodu birine gönder!');
  const kat = s.ayar.kategori;
  // "Karışık" sevgili sorularını içermez: arkadaş grubunda da açılıyor. Onlar yalnız "Sevgililer" seçilince gelir.
  const havuz = SORULAR.filter((q) => (kat === 'karisik' ? q.k !== 'c' : q.k === kat)).map((q) => q.id);
  const katilimcilar = karistir(oyuncular.map((o) => o.id));
  const toplam = katilimcilar.length * s.ayar.kisiBasi;
  let sorular = [];
  while (sorular.length < toplam) sorular = sorular.concat(karistir(havuz));
  sorular = sorular.slice(0, toplam);

  Object.assign(s, {
    faz: 'cevap',
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    sorular,
    tur: 0,
    cevaplar: {},
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    gecmis: [],
  });
}

export function hedef(s) {
  return s.katilimcilar[s.tur % s.katilimcilar.length];
}

// mevcutlar: şu an odada olan oyuncuların id'leri (çıkanlar beklenmez)
export function cevapVer(s, id, secim, mevcutlar) {
  if (s.faz !== 'cevap') throw new Error('Bu soru kapandı.');
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  if (!Number.isInteger(secim) || secim < 0 || secim > 3) throw new Error('Geçersiz seçim.');
  if (s.cevaplar[id] === secim) return false;
  s.cevaplar[id] = secim;
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && s.cevaplar[k] === undefined);
  if (bekleyen.length === 0) ortayaKoy(s);
}

export function ortayaKoy(s) {
  if (s.faz !== 'cevap') return false;
  const h = hedef(s);
  const hc = s.cevaplar[h];
  const dogrular = [];
  if (hc !== undefined) {
    for (const id of s.katilimcilar) {
      if (id !== h && s.cevaplar[id] === hc) { dogrular.push(id); s.puan[id]++; }
    }
  }
  s.gecmis.push({ soru: s.sorular[s.tur], hedef: h, cevaplar: { ...s.cevaplar }, dogrular });
  s.faz = 'sonuc';
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  s.tur++;
  s.cevaplar = {};
  s.faz = s.tur >= s.sorular.length ? 'bitti' : 'cevap';
}

// Oyun sonu özeti: genel uyum ve kim kimi ne kadar biliyor.
export function istatistik(s) {
  const cift = {}; // "tahminci>hedef" -> { dogru, toplam }
  let dogru = 0, toplam = 0;
  for (const g of s.gecmis) {
    const hc = g.cevaplar[g.hedef];
    if (hc === undefined) continue;
    for (const id of s.katilimcilar) {
      if (id === g.hedef || g.cevaplar[id] === undefined) continue;
      const k = id + '>' + g.hedef;
      cift[k] ??= { tahminci: id, hedef: g.hedef, dogru: 0, toplam: 0 };
      cift[k].toplam++;
      toplam++;
      if (g.cevaplar[id] === hc) { cift[k].dogru++; dogru++; }
    }
  }
  return {
    uyum: toplam ? Math.round((100 * dogru) / toplam) : 0,
    dogru, toplam,
    ciftler: Object.values(cift).sort((a, b) => b.dogru / b.toplam - a.dogru / a.toplam),
  };
}
