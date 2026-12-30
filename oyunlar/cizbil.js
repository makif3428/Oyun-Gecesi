// "Çiz Bil" oyun motoru.
// Sırayla biri 3 kelimeden birini seçip çizer, diğerleri tahmin eder.
// Puan: ilk bilen 3, ikinci 2, sonrakiler 1. Çizen kişi her bilen için +1.
// Zor kelimede herkes +1 fazla alır.
// Çizgiler kalem kaldırıldıkça odaya kaydedilir (sonradan gelen ya da sayfayı yenileyen de görür);
// çizilirken anlık görüntü ayrıca canlı yayınla (veritabanına yazmadan) gönderilir.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';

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

export const KOLAY = [
  'Ev', 'Ağaç', 'Güneş', 'Kedi', 'Köpek', 'Araba', 'Bisiklet', 'Uçak', 'Gemi', 'Balık', 'Çiçek', 'Elma', 'Muz',
  'Pizza', 'Dondurma', 'Pasta', 'Kalp', 'Yıldız', 'Ay', 'Bulut', 'Yağmur', 'Şemsiye', 'Gözlük', 'Saat', 'Telefon',
  'Bilgisayar', 'Gitar', 'Top', 'Kale', 'Robot', 'Roket', 'Kardan adam', 'Balon', 'Hediye', 'Mum', 'Ampul',
  'Anahtar', 'Kitap', 'Kalem', 'Makas', 'Çatal', 'Fincan', 'Çaydanlık', 'Yatak', 'Sandalye', 'Masa', 'Kapı',
  'Pencere', 'Merdiven', 'Köprü', 'Dağ', 'Deniz', 'Ada', 'Volkan', 'Gökkuşağı', 'Örümcek', 'Kelebek', 'Arı', 'Yılan',
  'Fil', 'Zürafa', 'Penguen', 'Tavşan', 'Kaplumbağa', 'Ahtapot', 'Köpekbalığı', 'Dinozor', 'Ejderha', 'Hayalet',
  'Uzaylı', 'Taç', 'Kılıç', 'Kupa', 'Bayrak', 'Çadır', 'Kamp ateşi', 'Hamburger', 'Simit', 'Karpuz', 'Havuç',
  'Mantar', 'Ayakkabı', 'Şapka', 'Tişört', 'Diş fırçası', 'Futbol', 'Basketbol', 'Kaykay', 'Paraşüt', 'Tren',
  'Otobüs', 'Helikopter', 'Deniz feneri', 'Kum saati', 'Mıknatıs', 'Pil', 'Fotoğraf makinesi', 'Örümcek ağı',
  'Salyangoz', 'Baykuş', 'Kurbağa', 'Denizanası', 'Çan', 'Bavul', 'Pusula', 'Harita', 'Fırça', 'Kaktüs', 'Kuş',
  'Yumurta', 'Bardak', 'Kaşık', 'Lamba', 'Çorap', 'Eldiven', 'Atkı', 'Ördek', 'Tavuk', 'İnek', 'At', 'Aslan',
  'Maymun', 'Çilek', 'Üzüm', 'Armut', 'Limon', 'Kiraz', 'Domates', 'Ekmek', 'Peynir', 'Kek', 'Kurabiye', 'Lolipop',
  'Uçurtma', 'Salıncak', 'Kaydırak', 'Kamyon', 'Traktör', 'Motosiklet', 'Denizaltı', 'Çapa', 'Yelkenli', 'Kurdele',
  'Zarf', 'Pasta mumu',
  'Semaver', 'Terlik', 'Tencere', 'Süpürge', 'Ütü', 'Buzdolabı', 'Halı', 'Perde', 'Soba', 'Mısır', 'Kestane', 'Baklava', 'Patlıcan', 'Sivrisinek', 'Hamam böceği', 'Kumanda', 'Radyatör', 'Çekiç', 'Şeftali', 'Tava',
  'Ananas', 'Portakal', 'Soğan', 'Biber', 'Salatalık', 'Patates', 'Deve', 'Kirpi', 'Kartal', 'Balina', 'Timsah', 'Zebra', 'Sürahi', 'Uğur böceği', 'Yengeç', 'Flamingo', 'Papağan', 'Tilki', 'Ayı', 'Sincap', 'Yarasa', 'Koyun', 'Fare', 'Leylek', 'Testere', 'Cetvel', 'Çanta', 'Cüzdan', 'Kravat', 'Yüzük', 'Havlu', 'Tarak', 'Ayna', 'Dürbün', 'Mikrofon', 'Kulaklık', 'Davul', 'Piyano', 'Trompet', 'Tabela', 'Saksı', 'Sepet', 'Kova', 'Balta', 'Kürek', 'Baret', 'Palmiye', 'Şimşek', 'Şömine', 'Tahterevalli', 'Kuyu', 'Çeşme', 'Heykel', 'Tünel', 'Termos',
];

export const ZOR = [
  'Deprem', 'Yerçekimi', 'Rüya', 'Saklambaç', 'Selfie', 'Trafik sıkışıklığı', 'Kar tanesi', 'Güneş tutulması',
  'Doğum günü', 'Düğün', 'Hıçkırık', 'Yankı', 'Mumya', 'Yangın söndürücü', 'Akvaryum', 'Labirent', 'Hazine sandığı',
  'Korsan', 'Şövalye', 'Vampir', 'Kovboy', 'Astronot', 'Dalgıç', 'Sihirbaz', 'Palyaço', 'Asansör',
  'Yürüyen merdiven', 'Bulmaca', 'Satranç', 'Bowling', 'Golf', 'Masa tenisi', 'Dart', 'Okçuluk', 'Buz pateni',
  'Yel değirmeni', 'Piramit', 'Eyfel Kulesi', 'Kız Kulesi', 'Kuyruklu yıldız', 'Kara delik', 'Mikroskop', 'Teleskop',
  'Stetoskop', 'Termometre', 'Kasırga', 'Gökdelen', 'Fabrika', 'Rüzgâr türbini', 'Güneş paneli', 'Trafik lambası',
  'Yaya geçidi', 'Bankamatik', 'Kumbara', 'Mezuniyet', 'Piknik', 'Mangal', 'Konser', 'Tiyatro', 'Ambulans',
  'İtfaiye aracı', 'Dönme dolap', 'Hız treni', 'Su kaydırağı', 'Sabun köpüğü', 'Diş macunu', 'Klavye',
  'Bilgisayar faresi', 'Kablosuz internet', 'Uyurgezer', 'Horlamak', 'Alkış', 'Sırt çantası', 'Çamaşır ipi',
  'Kuru temizleme',
  'Bulaşık dağı', 'Minibüste ayakta kalmak', 'Terlik fırlatan anne', 'Kahvehane', 'Pazarlık yapmak', 'Voleybol maçı', 'Elektrik kesintisi', 'Kapıcı', 'Çekirdek çitlemek', 'Lunapark', 'Otobüsü kaçırmak', 'Ay tutulması', 'Tavla oynamak', 'Kuaför', 'Hamur açmak', 'Trambolin', 'Balıkçı teknesi', 'Karne günü', 'Halay çekmek', 'Nazar boncuğu', 'Karınca yuvası', 'Çay bahçesi', 'Kapıda bekleyen kedi', 'Diş çektirmek', 'Bumerang', 'Dönerci', 'Kanguru', 'Çığ', 'Terzi', 'Havai fişek',
  'Cadı', 'Peri', 'Cüce', 'Dev', 'Ninja', 'Samuray', 'Korku filmi', 'Süper kahraman', 'Dedektif', 'Hırsız', 'Garson', 'Pilot', 'Çiftçi', 'Ressam', 'Çoban', 'Fırtına', 'Sis', 'Sel', 'Şelale', 'Mağara', 'Çöl', 'Buzdağı', 'Lahmacun', 'Mantı', 'Kahvaltı sofrası', 'Gözleme', 'Çorba', 'Güreş', 'Boks', 'Kayak', 'Kürek yarışı', 'Halter', 'Kaya tırmanışı', 'Eskrim', 'Jimnastik', 'Havalimanı', 'Otogar', 'Kütüphane', 'Hastane', 'Okul servisi', 'Korkuluk', 'Müze', 'Sinema salonu', 'Gelin', 'Disko topu', 'Tren yolculuğu', 'Eczane', 'Bakkal', 'Manav', 'Kasap', 'Taksi durağı', 'Benzinlik', 'Plaj', 'Hayvanat bahçesi', 'Sirk', 'Zaman makinesi', 'Spor salonu', 'Fırın', 'Falcı', 'Polis', 'Yüzme havuzu', 'Otopark', 'Orkestra', 'Ragbi', 'Çocuk parkı',
];

export const KELIMELER = [...KOLAY, ...ZOR];
export const ZORLUKLAR = [['karisik', '🎲 Karışık'], ['kolay', '🙂 Kolay'], ['zor', '🔥 Zor']];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: { sure: 80, tur: 1, zorluk: 'karisik', ...(ayar || {}) } };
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

function sec(liste, adet, kullanilan) {
  const taze = liste.filter((k) => !kullanilan.includes(k));
  return karistir(taze.length >= adet ? taze : liste).slice(0, adet);
}

// Seçenekler: karışıkta 2 kolay + 1 zor. Zor kelime daha çok puan getirir.
function secenekHazirla(s) {
  const z = s.ayar.zorluk || 'karisik';
  const kolay = (n) => sec(KOLAY, n, s.kullanilan).map((k) => ({ k, z: false }));
  const zor = (n) => sec(ZOR, n, s.kullanilan).map((k) => ({ k, z: true }));
  if (z === 'kolay') return kolay(3);
  if (z === 'zor') return zor(3);
  return karistir([...kolay(2), ...zor(1)]);
}

export function secenekler(s) {
  return (s.secenekler || []).map((o) => (typeof o === 'string' ? { k: o, z: false } : o));
}

function turHazirla(s) {
  Object.assign(s, {
    faz: 'sec',
    cizen: s.sira[s.tur],
    secenekler: secenekHazirla(s),
    zor: false,
    kelime: null,
    bitis: 0,
    cizim: [],
    bilenler: [],
    mesajlar: [],
    turAnahtar: Math.random().toString(36).slice(2, 9),
  });
}

export function kelimeSec(s, id, kelime, simdi = suan()) {
  if (s.faz !== 'sec') return false;
  if (id !== s.cizen) throw new Error('Kelimeyi çizen seçer.');
  const secim = secenekler(s).find((o) => o.k === kelime);
  if (!secim) throw new Error('Geçersiz kelime.');
  s.kelime = kelime;
  s.zor = !!secim.z;
  s.kullanilan.push(kelime);
  s.bitis = simdi + s.ayar.sure * 1000;
  s.faz = 'ciz';
}

export function cizgiEkle(s, id, cizgi) {
  if (s.faz !== 'ciz' || id !== s.cizen) return false;
  if (s.cizim.length >= EN_COK_CIZGI || s.cizim.some((c) => c.id === cizgi.id)) return false;
  const kisalt = (v) => Math.max(0, Math.min(999, Math.round(v)));
  if (cizgi.t === 'f') {
    s.cizim.push({ id: String(cizgi.id).slice(0, 12), t: 'f', r: String(cizgi.r).slice(0, 9), x: kisalt(cizgi.x), y: kisalt(cizgi.y) });
    return;
  }
  const p = (cizgi.p || []).slice(0, 2000).map((v) => Math.max(0, Math.min(1000, Math.round(v))));
  if (p.length < 2) return false;
  s.cizim.push({ id: String(cizgi.id).slice(0, 12), r: String(cizgi.r).slice(0, 9), k: Math.max(2, Math.min(80, cizgi.k | 0)), p });
}

// Son çizgiyi (ya da id'si verilen çizgiyi) geri al
export function geriAl(s, id, cizgiId) {
  if (s.faz !== 'ciz' || id !== s.cizen || !s.cizim.length) return false;
  if (cizgiId) {
    const i = s.cizim.map((c) => c.id).lastIndexOf(cizgiId);
    if (i < 0) return false;
    s.cizim.splice(i, 1);
  } else {
    s.cizim.pop();
  }
}

export function temizle(s, id) {
  if (s.faz !== 'ciz' || id !== s.cizen) return false;
  if (!s.cizim.length) return false;
  s.cizim = [];
}

// Karşılaştırma için sadeleştir: "cicek" yazan "çiçek" bilmiş sayılır.
export function sade(metin) {
  return String(metin)
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^0-9a-z]/g, '');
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
    const bonus = s.zor ? 1 : 0;
    s.puan[id] += Math.max(1, 4 - s.bilenler.length) + bonus;
    s.puan[s.cizen] += 1 + bonus;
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
  s.gecmis.push({ cizen: s.cizen, kelime: s.kelime, zor: !!s.zor, bilenler: [...s.bilenler] });
  s.faz = 'sonuc';
}

export function sureDoldu(s, simdi = suan()) {
  if (s.faz !== 'ciz' || simdi < s.bitis - 1500) return false;
  turBitir(s);
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  s.tur++;
  if (s.tur >= s.sira.length) { s.faz = 'bitti'; s.cizim = []; } else turHazirla(s);
}
