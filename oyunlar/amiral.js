// "Amiral Battı" oyun motoru (2 kişilik). DOM'a ve ağa dokunmaz.
//
// Tahta 10x10, kareler 0..99 (satır * 10 + sütun). Filo: 5, 4, 3, 3, 2. Gemiler çapraz dahil birbirine değemez.
// Akış: ayar (oynayacak ikili seçilir) -> dizim (herkes gemilerini dizip "Hazırım" der) -> savas -> bitti.
// İsabet ettiren tekrar atar, ıska sırayı geçirir. Batan geminin çevresi kendiliğinden ıska işaretlenir.
//
// Durum tek ortak JSON'dur; rakibin gemileri teknik olarak içinde durur ama ekran oyun bitene kadar
// onları hiçbir yerde çizmez. Çizim için herkese açık olan tek şey "atis" dizisidir:
//   atis[id] = o oyuncunun tahtasına atılanlar, 100 karakter: 0 boş, 1 ıska, 2 isabet, 3 batmış gemi, 4 otomatik ıska.
//
// Hamle fonksiyonları (secimDegistir, basla, hazir, at, tekrar, ayaraDon) taze taslak üzerinde çalışır.
// Geçersiz ya da gecikmiş hamlede (sıra yok, faz değişmiş, kare zaten atılmış...) hiçbir şey değiştirmeden false döner.

export const BILGI = {
  id: 'amiral',
  ad: 'Amiral Battı',
  simge: '🚢',
  renk: '#4fa8d8',
  enAz: 2,
  enCok: 2,
  aciklama: 'Gemilerini diz, rakibin filosunu bul ve batır. İsabet edersen yeniden atarsın!',
};

export const N = 10;
export const KARE = N * N;
export const FILO = [5, 4, 3, 3, 2];
const BOS = '0'.repeat(KARE);

const tamSayi = (x) => Number.isInteger(x);

export function yeniOyun() {
  return { faz: 'ayar', secim: [] };
}

// ---------------------------------------------------------------- yerleşim kuralları
// Bir geminin kapladığı kareler. Geçersiz girdide null.
export function gemiHucreleri(g) {
  if (!g || typeof g !== 'object') return null;
  const { boyut, r, c, yatay } = g;
  if (!tamSayi(boyut) || !tamSayi(r) || !tamSayi(c) || typeof yatay !== 'boolean') return null;
  if (boyut < 1 || boyut > N) return null;
  const son = yatay ? c + boyut - 1 : r + boyut - 1;
  if (r < 0 || c < 0 || r >= N || c >= N || son >= N) return null;
  const liste = [];
  for (let i = 0; i < boyut; i++) liste.push(yatay ? r * N + c + i : (r + i) * N + c);
  return liste;
}

function komsular(kare) {
  const r = Math.floor(kare / N);
  const c = kare % N;
  const liste = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < N && cc >= 0 && cc < N) liste.push(rr * N + cc);
    }
  }
  return liste;
}

// gemiler: [{ boyut, r, c, yatay }] (5 gemi). { ok, hata, gemiler: [{ boyut, hucreler }] } döner.
export function dizilimDogrula(gemiler) {
  if (!Array.isArray(gemiler) || gemiler.length !== FILO.length) return { ok: false, hata: 'Beş geminin hepsi dizilmeli.' };
  const boyutlar = gemiler.map((g) => g && g.boyut);
  const beklenen = [...FILO].sort((a, b) => a - b).join();
  if ([...boyutlar].sort((a, b) => a - b).join() !== beklenen) return { ok: false, hata: 'Filo 5, 4, 3, 3 ve 2 boyunda gemilerden oluşmalı.' };
  const sahip = new Array(KARE).fill(-1);
  const sonuc = [];
  for (let i = 0; i < gemiler.length; i++) {
    const hucreler = gemiHucreleri(gemiler[i]);
    if (!hucreler) return { ok: false, hata: 'Bir gemi tahtanın dışına taşıyor.' };
    for (const k of hucreler) {
      if (sahip[k] !== -1) return { ok: false, hata: 'Gemiler üst üste binemez.' };
      sahip[k] = i;
    }
    sonuc.push({ boyut: gemiler[i].boyut, hucreler });
  }
  for (let k = 0; k < KARE; k++) {
    if (sahip[k] === -1) continue;
    for (const j of komsular(k)) {
      if (sahip[j] !== -1 && sahip[j] !== sahip[k]) return { ok: false, hata: 'Gemiler birbirine değemez (çapraz da).' };
    }
  }
  return { ok: true, gemiler: sonuc };
}

// Elde "sabit" gemiler varken yeni bir geminin o yere konup konamayacağı.
export function yerlestirilebilir(sabitler, gemi) {
  const hucreler = gemiHucreleri(gemi);
  if (!hucreler) return false;
  const yasak = new Set();
  for (const g of sabitler) {
    const h = gemiHucreleri(g);
    if (!h) return false;
    for (const k of h) { yasak.add(k); for (const j of komsular(k)) yasak.add(j); }
  }
  return !hucreler.some((k) => yasak.has(k));
}

// Kurallara uyan rastgele bir dizilim: [{ boyut, r, c, yatay }]
export function rastgeleDizim(rastgele = Math.random) {
  const sec = (liste) => liste[Math.floor(rastgele() * liste.length)];
  for (let deneme = 0; deneme < 500; deneme++) {
    const gemiler = [];
    let tamam = true;
    for (const boyut of FILO) { // FILO büyükten küçüğe
      const adaylar = [];
      for (const yatay of [true, false]) {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const g = { boyut, r, c, yatay };
            if (yerlestirilebilir(gemiler, g)) adaylar.push(g);
          }
        }
      }
      if (!adaylar.length) { tamam = false; break; }
      gemiler.push(sec(adaylar));
    }
    if (tamam) return gemiler;
  }
  throw new Error('Dizilim üretilemedi.');
}

// ---------------------------------------------------------------- ayar
// mevcut: odadaki oyuncuların id listesi. Odada olmayanlar seçimden düşer.
export function gecerliSecim(s, mevcut) {
  if (mevcut.length === 2) return [...mevcut];
  return (Array.isArray(s.secim) ? s.secim : []).filter((id, i, a) => mevcut.includes(id) && a.indexOf(id) === i).slice(0, 2);
}

// Kurucu oynayacak ikiliyi seçer: yeni bir kişiye dokunmak, ikili doluysa en eskiyi düşürür.
export function secimDegistir(s, isteyen, kurucu, kisiId, mevcut) {
  if (s.faz !== 'ayar' || isteyen !== kurucu) return false;
  if (!mevcut.includes(kisiId) || mevcut.length < 3) return false;
  const secim = gecerliSecim(s, mevcut);
  const i = secim.indexOf(kisiId);
  if (i >= 0) secim.splice(i, 1);
  else { secim.push(kisiId); while (secim.length > 2) secim.shift(); }
  s.secim = secim;
}

function dizimKur(s, ikili, kisiler) {
  s.faz = 'dizim';
  s.secim = [...ikili];
  s.oyuncular = [...ikili];
  s.kisiler = Object.fromEntries(ikili.map((id) => [id, kisiler[id]]));
  s.oyunId = Math.random().toString(36).slice(2, 9);
  s.tahta = Object.fromEntries(ikili.map((id) => [id, { hazir: false, gemiler: null, atis: BOS }]));
  s.batik = Object.fromEntries(ikili.map((id) => [id, []]));
  s.sira = null;
  s.kazanan = null;
  s.atisNo = 0;
  s.son = null;
}

function kisiOzeti(oyuncular, ikili) {
  const kisiler = {};
  for (const id of ikili) {
    const o = oyuncular.find((x) => x.id === id);
    kisiler[id] = { ad: o.ad, renk: o.renk };
    if (o.emoji) kisiler[id].emoji = o.emoji;
  }
  return kisiler;
}

// oyuncular: odadaki oyuncu kayıtları ({ id, ad, renk, emoji? }). Yalnız kurucu başlatır.
export function basla(s, oyuncular, kurucu, isteyen) {
  if (s.faz !== 'ayar' || isteyen !== kurucu) return false;
  const mevcut = oyuncular.map((o) => o.id);
  const ikili = gecerliSecim(s, mevcut);
  if (ikili.length !== 2 || ikili[0] === ikili[1]) return false;
  dizimKur(s, ikili, kisiOzeti(oyuncular, ikili));
}

// ---------------------------------------------------------------- dizim
export function hazir(s, id, gemiler) {
  if (s.faz !== 'dizim' || !s.oyuncular.includes(id)) return false;
  const t = s.tahta[id];
  if (t.hazir) return false;
  const sonuc = dizilimDogrula(gemiler);
  if (!sonuc.ok) return false;
  t.gemiler = sonuc.gemiler;
  t.hazir = true;
  if (s.oyuncular.every((k) => s.tahta[k].hazir)) {
    s.faz = 'savas';
    s.sira = s.oyuncular[Math.floor(Math.random() * 2)];
  }
}

// ---------------------------------------------------------------- savaş
export const rakibi = (s, id) => s.oyuncular.find((k) => k !== id);

export function at(s, id, kare) {
  if (s.faz !== 'savas' || s.sira !== id || !s.oyuncular.includes(id)) return false;
  if (!tamSayi(kare) || kare < 0 || kare >= KARE) return false;
  const hedef = rakibi(s, id);
  const t = s.tahta[hedef];
  if (t.atis[kare] !== '0') return false; // çift dokunma / aynı kare
  const atis = t.atis.split('');
  const gemi = t.gemiler.find((g) => g.hucreler.includes(kare));
  let sonuc = 'iska';
  let boyut = null;
  if (!gemi) {
    atis[kare] = '1';
  } else {
    atis[kare] = '2';
    sonuc = 'isabet';
    if (gemi.hucreler.every((k) => atis[k] === '2' || atis[k] === '3')) {
      sonuc = 'batti';
      boyut = gemi.boyut;
      for (const k of gemi.hucreler) atis[k] = '3';
      for (const k of gemi.hucreler) for (const j of komsular(k)) if (atis[j] === '0') atis[j] = '4';
      s.batik[hedef].push(gemi.boyut);
    }
  }
  t.atis = atis.join('');
  s.atisNo += 1;
  s.son = { kim: id, kare, sonuc, boyut };
  if (t.gemiler.every((g) => g.hucreler.every((k) => atis[k] === '3'))) {
    s.faz = 'bitti';
    s.kazanan = id;
    s.sira = null;
  } else if (sonuc === 'iska') {
    s.sira = hedef;
  }
}

// ---------------------------------------------------------------- bitiş
// Aynı ikiliyle yeniden: ikisi de hâlâ odadaysa. Yalnız oynayanlar başlatabilir.
export function tekrar(s, isteyen, oyuncular) {
  if (s.faz !== 'bitti' || !s.oyuncular.includes(isteyen)) return false;
  const mevcut = oyuncular.map((o) => o.id);
  if (!s.oyuncular.every((k) => mevcut.includes(k))) return false;
  dizimKur(s, s.oyuncular, kisiOzeti(oyuncular, s.oyuncular));
}

// Oyuncuları değiştirmek için ayar ekranına dön (kurucu ya da oynayanlar).
export function ayaraDon(s, isteyen, kurucu) {
  if (s.faz !== 'bitti') return false;
  if (isteyen !== kurucu && !s.oyuncular.includes(isteyen)) return false;
  const secim = s.secim;
  Object.keys(s).forEach((k) => delete s[k]);
  Object.assign(s, { faz: 'ayar', secim });
}

// ---------------------------------------------------------------- yardımcılar (ekran da kullanır)
export function kalanGemiler(s, id) {
  const kalan = [...FILO];
  for (const b of s.batik[id]) {
    const i = kalan.indexOf(b);
    if (i >= 0) kalan.splice(i, 1);
  }
  return kalan;
}

export function istatistik(s, id) {
  const atis = s.tahta[rakibi(s, id)].atis;
  let at2 = 0;
  let isabet = 0;
  for (const ch of atis) {
    if (ch === '1') at2++;
    else if (ch === '2' || ch === '3') { at2++; isabet++; }
  }
  return { atis: at2, isabet };
}
