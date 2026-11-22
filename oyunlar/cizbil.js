// "Çiz Bil" oyun motoru.
// Sırayla biri 3 kelimeden birini seçip çizer, diğerleri tahmin eder.
// Puan: ilk bilen 3, ikinci 2, sonrakiler 1. Çizen kişi her bilen için +1.
// Çizgiler kalem kaldırıldıkça odaya kaydedilir (sonradan gelen ya da sayfayı yenileyen de görür);
// çizilirken anlık görüntü ayrıca canlı yayınla (veritabanına yazmadan) gönderilir.

import { karistir } from '../yardim.js';

export const BILGI = {
  id: 'cizbil',
  ad: 'Çiz Bil',
  simge: '🎨',
  renk: '#4cc9f0',
  enAz: 2,
  enCok: 8,
  aciklama: 'Biri telefonunda çizer, diğerleri canlı izleyip tahmin eder.',
};

export const SURELER = [60, 80, 100];
export const TURLAR = [1, 2, 3];
const EN_COK_CIZGI = 600;

export const KELIMELER = [
  'Ev', 'Ağaç', 'Güneş', 'Kedi', 'Köpek', 'Araba', 'Bisiklet', 'Uçak', 'Gemi', 'Balık', 'Çiçek', 'Elma', 'Muz',
  'Pizza', 'Dondurma', 'Pasta', 'Kalp', 'Yıldız', 'Ay', 'Bulut', 'Yağmur', 'Şemsiye', 'Gözlük', 'Saat', 'Telefon',
  'Bilgisayar', 'Gitar', 'Top', 'Kale', 'Robot', 'Roket', 'Kardan adam', 'Balon', 'Hediye', 'Mum', 'Ampul',
  'Anahtar', 'Kitap', 'Kalem', 'Makas', 'Çatal', 'Fincan', 'Çaydanlık', 'Yatak', 'Sandalye', 'Masa', 'Kapı',
  'Pencere', 'Merdiven', 'Köprü', 'Dağ', 'Deniz', 'Ada', 'Volkan', 'Gökkuşağı', 'Örümcek', 'Kelebek', 'Arı',
  'Yılan', 'Fil', 'Zürafa', 'Penguen', 'Tavşan', 'Kaplumbağa', 'Ahtapot', 'Köpekbalığı', 'Dinozor', 'Ejderha',
  'Hayalet', 'Uzaylı', 'Taç', 'Kılıç', 'Kupa', 'Bayrak', 'Çadır', 'Kamp ateşi', 'Hamburger', 'Simit', 'Karpuz',
  'Havuç', 'Mantar', 'Ayakkabı', 'Şapka', 'Tişört', 'Diş fırçası', 'Futbol', 'Basketbol', 'Kaykay', 'Paraşüt',
  'Tren', 'Otobüs', 'Helikopter', 'Deniz feneri', 'Kum saati', 'Mıknatıs', 'Pil', 'Fotoğraf makinesi', 'Örümcek ağı',
  'Salyangoz', 'Baykuş', 'Kurbağa', 'Denizanası', 'Çan', 'Bavul', 'Pusula', 'Harita', 'Fırça', 'Kaktüs',
];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { sure: 80, tur: 1 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli.');
  const katilimcilar = oyuncular.map((o) => o.id);
  let sira = [];
  for (let i = 0; i < s.ayar.tur; i++) sira = sira.concat(karistir(katilimcilar));
  Object.assign(s, {
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    sira,
    tur: 0,
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    kullanilan: [],
    gecmis: [],
  });
  turHazirla(s);
}

function turHazirla(s) {
  const havuz = KELIMELER.filter((k) => !s.kullanilan.includes(k));
  Object.assign(s, {
    faz: 'sec',
    cizen: s.sira[s.tur],
    secenekler: karistir(havuz.length >= 3 ? havuz : KELIMELER).slice(0, 3),
    kelime: null,
    bitis: 0,
    cizim: [],
    bilenler: [],
    mesajlar: [],
    turAnahtar: Math.random().toString(36).slice(2, 9),
  });
}

export function kelimeSec(s, id, kelime, simdi = Date.now()) {
  if (s.faz !== 'sec') return false;
  if (id !== s.cizen) throw new Error('Kelimeyi çizen seçer.');
  if (!s.secenekler.includes(kelime)) throw new Error('Geçersiz kelime.');
  s.kelime = kelime;
  s.kullanilan.push(kelime);
  s.bitis = simdi + s.ayar.sure * 1000;
  s.faz = 'ciz';
}

export function cizgiEkle(s, id, cizgi) {
  if (s.faz !== 'ciz' || id !== s.cizen) return false;
  if (s.cizim.length >= EN_COK_CIZGI || s.cizim.some((c) => c.id === cizgi.id)) return false;
  const p = (cizgi.p || []).slice(0, 2000).map((v) => Math.max(0, Math.min(1000, Math.round(v))));
  if (p.length < 2) return false;
  s.cizim.push({ id: String(cizgi.id).slice(0, 12), r: String(cizgi.r).slice(0, 9), k: Math.max(2, Math.min(80, cizgi.k | 0)), p });
}

export function temizle(s, id) {
  if (s.faz !== 'ciz' || id !== s.cizen) return false;
  if (!s.cizim.length) return false;
  s.cizim = [];
}

export function sade(metin) {
  return String(metin).toLocaleLowerCase('tr-TR').replace(/[^0-9a-zçğıöşü]/g, '');
}

// Bir harf farkla mı kaçırdı? (ekranda "çok yakın" demek için)
export function yakinMi(a, b) {
  a = sade(a); b = sade(b);
  if (a === b || Math.abs(a.length - b.length) > 1 || b.length < 4) return false;
  let i = 0, j = 0, fark = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++fark > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return fark + (a.length - i) + (b.length - j) <= 1;
}

export function tahmin(s, id, metin, mevcutlar) {
  if (s.faz !== 'ciz') throw new Error('Şu an tahmin zamanı değil.');
  if (!s.katilimcilar.includes(id) || id === s.cizen) return false;
  if (s.bilenler.includes(id)) return false;
  const temiz = String(metin || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!sade(temiz)) return false;
  if (sade(temiz) === sade(s.kelime)) {
    s.bilenler.push(id);
    s.puan[id] += Math.max(1, 4 - s.bilenler.length);
    s.puan[s.cizen] += 1;
    s.mesajlar.push({ id, dogru: true });
    const tahminciler = s.katilimcilar.filter((k) => k !== s.cizen && mevcutlar.includes(k));
    if (tahminciler.every((k) => s.bilenler.includes(k))) turBitir(s);
  } else {
    s.mesajlar.push({ id, m: temiz });
  }
  s.mesajlar = s.mesajlar.slice(-25);
}

export function turBitir(s) {
  if (s.faz !== 'ciz' && s.faz !== 'sec') return false;
  s.gecmis.push({ cizen: s.cizen, kelime: s.kelime, bilenler: [...s.bilenler] });
  s.faz = 'sonuc';
}

export function sureDoldu(s, simdi = Date.now()) {
  if (s.faz !== 'ciz' || simdi < s.bitis - 1500) return false;
  turBitir(s);
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  s.tur++;
  if (s.tur >= s.sira.length) { s.faz = 'bitti'; s.cizim = []; } else turHazirla(s);
}
