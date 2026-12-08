// "101 Okey" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → oyun → elSonu → oyun … → bitti
// 106 taş: 4 renk × 1-13 × 2 + 2 sahte okey. Taş kimlikleri 0-103 normal, 104-105 sahte okey.
// Göstergenin bir üstü okeydir (13'ün üstü 1). Sahte okey, okeyin yerine geçen sıradan bir taştır.
// Koltuklar saat yönünün tersine sıralı: 0 → 1 → 2 → 3. Bir oyuncunun "solu" bir önceki koltuktur;
// herkes kendi önüne atar, sıradaki oyuncu soldakinin son attığı taşı alabilir.
// Eşli modda 0-2 ve 1-3 takımdır.

export const BILGI = {
  id: 'okey101',
  ad: '101 Okey',
  simge: '🀄',
  renk: '#f4a261',
  enAz: 1,
  enCok: 4,
  aciklama: 'Tekli ya da eşli 101. Eksik koltuklara bot oturur.',
};

export const RENK_ADLARI = ['Kırmızı', 'Sarı', 'Mavi', 'Siyah'];
export const EL_SECENEK = [1, 3, 5, 7, 9, 11];
export const SURE_SECENEK = [0, 30, 60];
const BOT_ADLARI = ['Bot Hüsnü', 'Bot Nuri', 'Bot Cemile', 'Bot Rıza', 'Bot Saadet', 'Bot Kâmil'];

// ---------------------------------------------------------------- rastgelelik
// Taşlar tarayıcının kriptografik rastgele sayı üreticisiyle karıştırılır (Math.random değil).
function rastgeleTam(n) {
  const c = globalThis.crypto;
  if (c?.getRandomValues) {
    const sinir = Math.floor(0x100000000 / n) * n; // modülo yanlılığı olmasın
    const kutu = new Uint32Array(1);
    do c.getRandomValues(kutu); while (kutu[0] >= sinir);
    return kutu[0] % n;
  }
  return Math.floor(Math.random() * n);
}
export function karistir(dizi) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rastgeleTam(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------- taşlar
export const SAHTE = (t) => t >= 104;
export function tasYuzu(t) {
  if (SAHTE(t)) return { sahte: true };
  return { r: Math.floor(t / 26), n: (t % 13) + 1 };
}
// Taşın oyundaki değeri: { r, n, joker }. Okey (gerçek taş) jokerdir, sahte okey okeyin değerini alır.
export function deger(t, okey) {
  if (SAHTE(t)) return { r: okey.r, n: okey.n, joker: false };
  const y = tasYuzu(t);
  return { r: y.r, n: y.n, joker: y.r === okey.r && y.n === okey.n };
}
export const jokerMi = (t, okey) => deger(t, okey).joker;

// Bir grup taşı per (seri ya da aynı sayı) olarak çöz. En yüksek toplamı veren yorumu döner.
// d: [{ t, r, n }] okeyler temsil ettikleri değeri taşır.
export function perCoz(taslar, okey) {
  if (taslar.length < 3) return null;
  const d = taslar.map((t) => ({ t, ...deger(t, okey) }));
  const normal = d.filter((x) => !x.joker);
  const joker = d.filter((x) => x.joker);
  if (!normal.length) return null;
  let enIyi = null;

  // Seri: aynı renk, ardışık, 1-13 arası (13'ten 1'e geçilmez)
  const L = d.length;
  const renk = normal[0].r;
  const sayilar = normal.map((x) => x.n);
  if (L <= 13 && normal.every((x) => x.r === renk) && new Set(sayilar).size === sayilar.length) {
    const min = Math.min(...sayilar);
    const max = Math.max(...sayilar);
    for (let a = Math.min(min, 14 - L); a >= 1; a--) {
      if (a + L - 1 < max) break;
      const dizi = [];
      const kalanJoker = [...joker];
      for (let n = a; n < a + L; n++) {
        const x = normal.find((y) => y.n === n);
        if (x) dizi.push({ t: x.t, r: x.r, n });
        else dizi.push({ t: kalanJoker.pop().t, r: renk, n });
      }
      const toplam = dizi.reduce((s, x) => s + x.n, 0);
      enIyi = { tur: 'seri', d: dizi, toplam };
      break; // en büyük başlangıç en yüksek toplamı verir
    }
  }

  // Aynı sayı: farklı renkler, 3-4 taş
  if (L <= 4) {
    const n = normal[0].n;
    const renkler = normal.map((x) => x.r);
    if (normal.every((x) => x.n === n) && new Set(renkler).size === renkler.length) {
      const bos = [0, 1, 2, 3].filter((r) => !renkler.includes(r));
      const dizi = [...normal.map((x) => ({ t: x.t, r: x.r, n })), ...joker.map((x, i) => ({ t: x.t, r: bos[i], n }))];
      dizi.sort((a, b) => a.r - b.r);
      const toplam = n * L;
      if (!enIyi || toplam > enIyi.toplam) enIyi = { tur: 'kat', d: dizi, toplam };
    }
  }
  return enIyi;
}

export function ciftMi(a, b, okey) {
  const x = deger(a, okey);
  const y = deger(b, okey);
  if (x.joker || y.joker) return true;
  return x.r === y.r && x.n === y.n;
}

// Masadaki bir gruba taş işlenebilir mi? Olursa yeni grup ve (okey alındıysa) alınan okey döner.
export function isleSonuc(g, t, okey) {
  const v = deger(t, okey);
  // Okey çalma: gruptaki okey bu taşın değerini temsil ediyorsa yer değiştirir
  if (!v.joker) {
    const i = g.d.findIndex((x) => jokerMi(x.t, okey) && x.r === v.r && x.n === v.n);
    if (i >= 0) {
      const d = g.d.map((x) => ({ ...x }));
      const alinan = d[i];
      d[i] = { t, r: v.r, n: v.n };
      return { d, alinan };
    }
  }
  if (g.tur === 'cift') return null;
  if (g.tur === 'seri') {
    const r = g.d[0].r;
    const min = g.d[0].n;
    const max = g.d[g.d.length - 1].n;
    if (v.joker) {
      if (max < 13) return { d: [...g.d, { t, r, n: max + 1 }], alinan: null };
      if (min > 1) return { d: [{ t, r, n: min - 1 }, ...g.d], alinan: null };
      return null;
    }
    if (v.r !== r) return null;
    if (v.n === max + 1 && max < 13) return { d: [...g.d, { t, r, n: v.n }], alinan: null };
    if (v.n === min - 1 && min > 1) return { d: [{ t, r, n: v.n }, ...g.d], alinan: null };
    return null;
  }
  // kat (aynı sayı)
  if (g.d.length >= 4) return null;
  const n = g.d[0].n;
  const renkler = g.d.map((x) => x.r);
  if (v.joker) {
    const bos = [0, 1, 2, 3].find((r) => !renkler.includes(r));
    return { d: [...g.d, { t, r: bos, n }].sort((a, b) => a.r - b.r), alinan: null };
  }
  if (v.n !== n || renkler.includes(v.r)) return null;
  return { d: [...g.d, { t, r: v.r, n }].sort((a, b) => a.r - b.r), alinan: null };
}

export function islenebilirMi(s, t) {
  if (jokerMi(t, s.okey)) return false;
  return s.masa.some((g) => isleSonuc(g, t, s.okey));
}

// Eldeki taşların ceza değeri: okey 101, diğerleri üzerindeki sayı (sahte okey okeyin sayısı).
export function elDegeri(el, okey, ciftActi = false) {
  let normal = 0;
  let joker = 0;
  for (const t of el) {
    const v = deger(t, okey);
    if (v.joker) joker++;
    else normal += v.n;
  }
  return normal * (ciftActi ? 2 : 1) + joker * 101;
}

// ---------------------------------------------------------------- yardımcılar
export const solu = (k) => (k + 3) % 4;
export const sagi = (k) => (k + 1) % 4;
export const esi = (k) => (k + 2) % 4;

export function koltukBul(s, id) {
  return s.koltuklar ? s.koltuklar.findIndex((k) => k && k.id === id && !k.bot) : -1;
}

export function barajPer(s) {
  return s.ayar.katlamali ? Math.max(101, s.enYuksekPer + 1) : 101;
}
export function barajCift(s) {
  return s.ayar.katlamali ? Math.max(5, s.enYuksekCift + 1) : 5;
}

function olay(s, metin, tip = '') {
  s.olaylar.push({ m: metin, tip, no: ++s.olayNo });
  if (s.olaylar.length > 8) s.olaylar.shift();
}

const ad = (s, k) => s.koltuklar[k]?.ad || '?';

function ceza(s, k, puan, neden) {
  s.elCeza[k] += puan;
  s.cezaListe.push({ k, puan, neden });
}

function elimdenCikar(s, k, idler) {
  const el = s.eller[k];
  for (const t of idler) {
    const i = el.indexOf(t);
    if (i < 0) throw new Error('Bu taş elinde yok.');
    el.splice(i, 1);
  }
}

function siramMi(s, k) {
  if (s.faz !== 'oyun') throw new Error('El şu an oynanmıyor.');
  if (s.sira !== k) throw new Error('Sıra sende değil.');
}

function benzersiz(idler) {
  return new Set(idler).size === idler.length;
}

// ---------------------------------------------------------------- ayar
export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { mod: 'tekli', el: 11, katlamali: false, sure: 0 },
    koltuklar: [null, null, null, null],
    skorlar: [],
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function otur(s, kisi, koltuk) {
  if (s.faz !== 'ayar') throw new Error('Oyun başladı, yer değiştirilemez.');
  if (koltuk < 0 || koltuk > 3) return false;
  const dolu = s.koltuklar[koltuk];
  if (dolu && dolu.id === kisi.id) { s.koltuklar[koltuk] = null; return; } // kalk
  if (dolu) throw new Error('Bu koltuk dolu.');
  s.koltuklar = s.koltuklar.map((k) => (k && k.id === kisi.id ? null : k));
  s.koltuklar[koltuk] = { id: kisi.id, ad: kisi.ad, renk: kisi.renk, bot: false };
}

// Odadan çıkanları koltuklardan kaldır (ayar ekranında).
export function koltuklariTemizle(s, mevcutIdler) {
  if (s.faz !== 'ayar') return false;
  let degisti = false;
  s.koltuklar = s.koltuklar.map((k) => {
    if (k && !mevcutIdler.includes(k.id)) { degisti = true; return null; }
    return k;
  });
  if (!degisti) return false;
}

export function basla(s) {
  if (s.faz !== 'ayar') return false;
  if (!s.koltuklar.some((k) => k && !k.bot)) throw new Error('Önce bir koltuğa otur.');
  const adlar = karistir(BOT_ADLARI);
  s.koltuklar = s.koltuklar.map((k, i) => k || { id: 'bot' + i, ad: adlar[i], renk: '#8d99ae', bot: true });
  s.skorlar = [];
  s.elNo = 0;
  s.baslayan = rastgeleTam(4);
  s.olayNo = 0;
  elBaslat(s);
}

// Bir oyuncu yokken yerine bot oynasın / geri dönünce yerini alsın.
export function botaDevret(s, koltuk, bot) {
  const k = s.koltuklar?.[koltuk];
  if (!k || k.id.startsWith('bot')) return false;
  if (!!k.bot === bot) return false;
  k.bot = bot;
  olay(s, bot ? `${k.ad} yerine bot oynuyor` : `${k.ad} masaya döndü`);
}

// ---------------------------------------------------------------- el
export function elBaslat(s, simdi = Date.now()) {
  s.elNo += 1;
  if (s.elNo > 1) s.baslayan = sagi(s.baslayan);
  const taslar = karistir([...Array(106).keys()]);
  // Gösterge sahte okey olamaz
  let gi = taslar.findIndex((t) => !SAHTE(t));
  const gosterge = taslar.splice(gi, 1)[0];
  const gy = tasYuzu(gosterge);
  const okey = { r: gy.r, n: gy.n === 13 ? 1 : gy.n + 1 };
  const eller = [[], [], [], []];
  for (let i = 0; i < 4; i++) {
    const k = (s.baslayan + i) % 4;
    eller[k] = taslar.splice(0, i === 0 ? 22 : 21);
  }
  Object.assign(s, {
    faz: 'oyun',
    gosterge,
    okey,
    deste: taslar,
    eller,
    atilan: [[], [], [], []],
    masa: [],
    grupNo: 0,
    acilis: [null, null, null, null], // { tur: 'per'|'cift', toplam, turNo }
    enYuksekPer: 0,
    enYuksekCift: 0,
    sira: s.baslayan,
    cekti: true, // başlayan 22 taşla başlar, çekmeden atar
    yanTasi: null,
    sonCekilen: null,
    turNo: 0,
    hamleNo: (s.hamleNo || 0) + 1,
    elCeza: [0, 0, 0, 0],
    cezaListe: [],
    olaylar: [],
    sonuc: null,
  });
  sureKur(s, simdi);
  olay(s, `${s.elNo}. el başladı. ${ad(s, s.baslayan)} başlıyor.`);
}

function sureKur(s, simdi = Date.now()) {
  s.bitis = s.ayar.sure ? simdi + s.ayar.sure * 1000 : null;
}

export function cek(s, k) {
  siramMi(s, k);
  if (s.cekti) throw new Error('Zaten taş aldın, şimdi bir taş at.');
  if (!s.deste.length) { elBitir(s, null, false); return; }
  const t = s.deste.shift();
  s.eller[k].push(t);
  s.cekti = true;
  s.sonCekilen = t;
  s.hamleNo++;
}

export function yandanAl(s, k) {
  siramMi(s, k);
  if (s.cekti) throw new Error('Zaten taş aldın.');
  const yig = s.atilan[solu(k)];
  if (!yig.length) throw new Error('Yanda alınacak taş yok.');
  const t = yig.pop();
  s.eller[k].push(t);
  s.cekti = true;
  s.yanTasi = t;
  s.sonCekilen = t;
  s.hamleNo++;
}

// Yandan alınan taş kullanılamadı: geri konur, 101 ceza, desteden çekilir.
export function yanGeriVer(s, k) {
  siramMi(s, k);
  if (s.yanTasi == null) return false;
  elimdenCikar(s, k, [s.yanTasi]);
  s.atilan[solu(k)].push(s.yanTasi);
  s.yanTasi = null;
  s.cekti = false;
  ceza(s, k, 101, 'Yandan aldığı taşı kullanamadı');
  olay(s, `${ad(s, k)} yandan aldığı taşı kullanamadı: 101 ceza`, 'ceza');
  cek(s, k);
}

function islemeKontrol(s, k) {
  siramMi(s, k);
  if (!s.cekti) throw new Error('Önce taş çek.');
  const a = s.acilis[k];
  if (!a) throw new Error('Önce açman gerekiyor.');
  if (a.turNo === s.turNo) throw new Error('Açtığın turda taş işleyemez, per indiremezsin. Sonraki turu bekle.');
  return a;
}

function grupEkle(s, k, tur, d) {
  s.masa.push({ id: ++s.grupNo, sahip: k, tur, d: d.map((x) => ({ ...x, k })) });
}

// Açış. gruplar: [[taşId…]…]. tur 'per' ya da 'cift'.
export function ac(s, k, gruplar, tur) {
  siramMi(s, k);
  if (!s.cekti) throw new Error('Önce taş çek.');
  if (s.acilis[k]) throw new Error('Zaten açtın.');
  const hepsi = gruplar.flat();
  if (!benzersiz(hepsi) || !hepsi.every((t) => s.eller[k].includes(t))) throw new Error('Bu taşlar elinde yok.');
  if (s.eller[k].length - hepsi.length < 1) throw new Error('Elinde atacak bir taş kalmalı.');
  if (s.yanTasi != null && !hepsi.includes(s.yanTasi)) throw new Error('Yandan aldığın taşı açışında kullanmalısın.');

  let toplam = 0;
  const cozumler = [];
  if (tur === 'per') {
    for (const g of gruplar) {
      const c = perCoz(g, s.okey);
      if (!c) throw new Error('Geçersiz per var.');
      cozumler.push(c);
      toplam += c.toplam;
    }
    const b = barajPer(s);
    if (toplam < b) throw new Error(`Açmak için en az ${b} gerekli (şu an ${toplam}).`);
  } else {
    for (const g of gruplar) {
      if (g.length !== 2 || !ciftMi(g[0], g[1], s.okey)) throw new Error('Geçersiz çift var.');
    }
    toplam = gruplar.length;
    const b = barajCift(s);
    if (toplam < b) throw new Error(`Çiftten açmak için en az ${b} çift gerekli (şu an ${toplam}).`);
  }

  elimdenCikar(s, k, hepsi);
  if (tur === 'per') {
    cozumler.forEach((c) => grupEkle(s, k, c.tur, c.d));
    s.enYuksekPer = Math.max(s.enYuksekPer, toplam);
  } else {
    for (const [a, b] of gruplar) grupEkle(s, k, 'cift', ciftD(a, b, s.okey));
    s.enYuksekCift = Math.max(s.enYuksekCift, toplam);
  }
  s.acilis[k] = { tur, toplam, turNo: s.turNo };
  olay(s, tur === 'per' ? `${ad(s, k)} ${toplam} ile açtı` : `${ad(s, k)} ${toplam} çiftle açtı`, 'acis');

  // Yandan alınan taşla açınca, taşı atan ceza yer
  if (s.yanTasi != null) {
    const v = deger(s.yanTasi, s.okey);
    const carpan = tur === 'per' ? 10 : 20;
    const puan = v.n * carpan;
    ceza(s, solu(k), puan, `Attığı taşla ${ad(s, k)} açtı`);
    olay(s, `${ad(s, solu(k))}, ${ad(s, k)} attığı taşla açtığı için ${puan} ceza yedi`, 'ceza');
    s.yanTasi = null;
  }
  // Siler
  if (tur === 'per' && toplam >= 150) {
    ceza(s, k, -101, '150 ve üstü açtı (siler)');
    olay(s, `${ad(s, k)} 150 üstü açtı: siler!`, 'siler');
  }
  if (tur === 'cift' && toplam >= 7) {
    ceza(s, k, -101, '7 çift açtı (siler)');
    olay(s, `${ad(s, k)} ${toplam} çift açtı: siler!`, 'siler');
  }
  s.hamleNo++;
}

function ciftD(a, b, okey) {
  const x = deger(a, okey);
  const y = deger(b, okey);
  const v = x.joker ? y : x;
  return [{ t: a, r: v.r, n: v.n }, { t: b, r: v.r, n: v.n }];
}

// Açtıktan sonraki turlarda yeni grup indirme. Per açan per, çift açan çift indirir.
export function indir(s, k, taslar) {
  const a = islemeKontrol(s, k);
  if (!benzersiz(taslar) || !taslar.every((t) => s.eller[k].includes(t))) throw new Error('Bu taşlar elinde yok.');
  if (s.eller[k].length - taslar.length < 1) throw new Error('Elinde atacak bir taş kalmalı.');
  if (a.tur === 'per') {
    const c = perCoz(taslar, s.okey);
    if (!c) throw new Error(taslar.length === 2 ? 'Per açtın, çift indiremezsin. Çiftten açan birine çift işleyebilirsin.' : 'Bu geçerli bir per değil.');
    elimdenCikar(s, k, taslar);
    grupEkle(s, k, c.tur, c.d);
  } else {
    if (taslar.length !== 2) throw new Error('Çiftten açtın: sadece çift indirebilir, perlere tek tek taş işleyebilirsin.');
    if (!ciftMi(taslar[0], taslar[1], s.okey)) throw new Error('Bu iki taş çift değil.');
    elimdenCikar(s, k, taslar);
    grupEkle(s, k, 'cift', ciftD(taslar[0], taslar[1], s.okey));
  }
  if (taslar.includes(s.yanTasi)) s.yanTasi = null;
  s.hamleNo++;
}

// Per açan, çiftten açmış birinin çiftlerine yeni bir çift işleyebilir (kendisi çift açamaz ama işleyebilir).
export function ciftIsle(s, k, taslar, hedef) {
  const a = islemeKontrol(s, k);
  if (a.tur !== 'per') throw new Error('Çiftten açtın: çifti doğrudan indirebilirsin.');
  if (!s.acilis[hedef] || s.acilis[hedef].tur !== 'cift') throw new Error('Çift sadece çiftten açan birine işlenir.');
  if (taslar.length !== 2 || !benzersiz(taslar) || !taslar.every((t) => s.eller[k].includes(t))) throw new Error('İki taş seç.');
  if (!ciftMi(taslar[0], taslar[1], s.okey)) throw new Error('Bu iki taş çift değil.');
  if (s.eller[k].length - 2 < 1) throw new Error('Elinde atacak bir taş kalmalı.');
  elimdenCikar(s, k, taslar);
  s.masa.push({ id: ++s.grupNo, sahip: hedef, tur: 'cift', d: ciftD(taslar[0], taslar[1], s.okey).map((x) => ({ ...x, k })) });
  if (taslar.includes(s.yanTasi)) s.yanTasi = null;
  s.hamleNo++;
}

export function isle(s, k, t, grupId) {
  islemeKontrol(s, k);
  if (!s.eller[k].includes(t)) throw new Error('Bu taş elinde yok.');
  const g = s.masa.find((x) => x.id === grupId);
  if (!g) throw new Error('Grup bulunamadı.');
  const r = isleSonuc(g, t, s.okey);
  if (!r) throw new Error('Bu taş oraya işlenmez.');
  if (!r.alinan && s.eller[k].length < 2) throw new Error('Elinde atacak bir taş kalmalı.');
  elimdenCikar(s, k, [t]);
  g.d = r.d.map((x) => (x.t === t ? { ...x, k } : x));
  if (r.alinan) {
    s.eller[k].push(r.alinan.t);
    const sahip = r.alinan.k;
    if (sahip !== k) {
      ceza(s, sahip, 101, 'Okeyi çalındı');
      olay(s, `${ad(s, k)}, ${ad(s, sahip)} oyuncusunun okeyini çaldı: 101 ceza`, 'ceza');
    } else {
      olay(s, `${ad(s, k)} masadaki okeyini geri aldı`);
    }
  }
  if (t === s.yanTasi) s.yanTasi = null;
  s.hamleNo++;
}

// Taş atma. Elde taş kalmazsa el biter.
export function at(s, k, t, simdi = Date.now()) {
  siramMi(s, k);
  if (!s.cekti) throw new Error('Önce taş çek.');
  if (!s.eller[k].includes(t)) throw new Error('Bu taş elinde yok.');
  if (s.yanTasi != null) throw new Error('Yandan aldığın taşı kullanmadan taş atamazsın.');
  const bitiyor = s.eller[k].length === 1;
  if (bitiyor && !s.acilis[k]) throw new Error('Açmadan bitemezsin.');
  const okeyMi = jokerMi(t, s.okey);
  if (!bitiyor) {
    if (okeyMi) {
      ceza(s, k, 101, 'Okey attı');
      olay(s, `${ad(s, k)} okey attı: 101 ceza`, 'ceza');
    } else if (islenebilirMi(s, t)) {
      ceza(s, k, 101, 'İşlenebilir taş attı');
      olay(s, `${ad(s, k)} işlenebilir taş attı: 101 ceza`, 'ceza');
    }
  }
  elimdenCikar(s, k, [t]);
  s.atilan[k].push(t);
  s.hamleNo++;
  if (bitiyor) { elBitir(s, k, okeyMi); return; }
  s.turNo++;
  s.sira = sagi(k);
  s.cekti = false;
  s.sonCekilen = null;
  sureKur(s, simdi);
  if (!s.deste.length) elBitir(s, null, false);
}

// ---------------------------------------------------------------- puanlama
export function elBitir(s, bitiren, okeyle) {
  const esli = s.ayar.mod === 'esli';
  let carpan = 1;
  const nedenler = [];
  if (bitiren != null) {
    const a = s.acilis[bitiren];
    const elden = a.turNo === s.turNo;
    if (elden) { carpan *= 4; nedenler.push('elden bitti ×4'); }
    else if (a.tur === 'cift') { carpan *= 2; nedenler.push('çiftten bitti ×2'); }
    if (okeyle) { carpan *= 2; nedenler.push('okeyle bitti ×2'); }
  }
  const satir = [0, 1, 2, 3].map((k) => {
    let temel;
    let aciklama;
    if (k === bitiren) { temel = -101 * carpan; aciklama = 'Bitirdi'; }
    else if (esli && bitiren != null && k === esi(bitiren)) { temel = 0; aciklama = 'Eşi bitirdi'; }
    else if (!s.acilis[k]) {
      const okeyler = s.eller[k].filter((t) => jokerMi(t, s.okey)).length;
      temel = (202 + okeyler * 101) * carpan;
      aciklama = okeyler ? `Açamadı, elde ${okeyler} okey` : 'Açamadı';
    } else {
      temel = elDegeri(s.eller[k], s.okey, s.acilis[k].tur === 'cift') * carpan;
      aciklama = s.acilis[k].tur === 'cift' ? 'Elde kalan ×2 (çift)' : 'Elde kalan';
    }
    const cz = s.elCeza[k];
    return { temel, ceza: cz, puan: temel + cz, aciklama };
  });
  s.skorlar.push({
    el: s.elNo,
    bitiren,
    okeyle: !!okeyle,
    nedenler,
    satir,
    cezalar: s.cezaListe,
  });
  s.sonuc = { bitiren, okeyle: !!okeyle, nedenler };
  s.faz = s.elNo >= s.ayar.el ? 'bitti' : 'elSonu';
  s.bitis = null;
  s.hamleNo++;
  if (bitiren != null) olay(s, `${ad(s, bitiren)} eli bitirdi!${nedenler.length ? ' (' + nedenler.join(', ') + ')' : ''}`, 'bitis');
  else olay(s, 'Deste bitti, el sona erdi.');
}

export function sonrakiEl(s) {
  if (s.faz !== 'elSonu') return false;
  elBaslat(s);
}

export function toplamlar(s) {
  const t = [0, 0, 0, 0];
  for (const e of s.skorlar) e.satir.forEach((x, k) => { t[k] += x.puan; });
  return t;
}

export function takimToplamlari(s) {
  const t = toplamlar(s);
  return [t[0] + t[2], t[1] + t[3]];
}

export function yenidenBaslat(s) {
  if (s.faz !== 'bitti') return false;
  const koltuklar = s.koltuklar.map((k) => (k && !k.id.startsWith('bot') ? { ...k, bot: false } : null));
  Object.assign(s, yeniOyun(s.ayar), { koltuklar });
}
