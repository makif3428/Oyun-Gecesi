// "İsim Şehir" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → yaz → kontrol (sütun sütun) → sonuc → yaz … → bitti
// Bir harf gelir, herkes aynı anda sütunları doldurur. Bütün sütunları ilk dolduran "Bitirdim" derse
// diğerlerine kısa bir son süre kalır. Sonra cevaplar sütun sütun açılır; şüpheli bulunan cevaba itiraz edilir.
// İtiraz oy değildir: kararı oda kurucusu verir (geçerli / geçersiz) ve sütun kapanana kadar değiştirebilir.
// Karar gelmezse kısa bir ek süreden sonra cevap geçerli sayılır.
// Benzersiz 10, aynısını yazan varsa 5, sütunu tek başına dolduran 20, boş ya da geçersiz 0.

import { suan } from '../saat.js?v=1';

export const BILGI = {
  id: 'isimsehir',
  ad: 'İsim Şehir',
  simge: '🔤',
  renk: '#b8d660',
  enAz: 2,
  enCok: 8,
  aciklama: 'Bir harf gelir, herkes aynı anda doldurur. Uydurana itiraz et, kararı kurucu versin!',
};

export const SUTUNLAR = {
  isim: { ad: 'İsim', simge: '🙋' },
  sehir: { ad: 'Şehir', simge: '🏙️' },
  hayvan: { ad: 'Hayvan', simge: '🐾' },
  bitki: { ad: 'Bitki', simge: '🌿' },
  esya: { ad: 'Eşya', simge: '🪑' },
  unlu: { ad: 'Ünlü', simge: '⭐' },
  yemek: { ad: 'Yemek', simge: '🍲' },
  ulke: { ad: 'Ülke', simge: '🌍' },
  meslek: { ad: 'Meslek', simge: '🧑‍🔧' },
  dizi: { ad: 'Dizi / film', simge: '🎬' },
  marka: { ad: 'Marka', simge: '🏷️' },
  bahane: { ad: 'Geç kalma bahanesi', simge: '🙄' },
};
export const VARSAYILAN_SUTUNLAR = ['isim', 'sehir', 'hayvan', 'bitki', 'esya', 'unlu'];
export const EN_AZ_SUTUN = 3;
export const EN_COK_SUTUN = 8;
export const TUR_SECENEKLER = [3, 5, 8];
export const SURELER = [60, 90, 120, 180];
export const HAZIR_SURESI = 3000;      // ms: harf açılmadan önceki geri sayım
export const BITIRDI_SURESI = 10000;   // ms: biri bitirince diğerlerine kalan
export const TESLIM_PAYI = 4000;       // ms: süre bitince yazılanların ulaşması için tanınan pay
export const KONTROL_SURESI = 45;      // sn: bir sütunun kontrolü
export const ITIRAZ_SURESI = 12000;    // ms: yeni itirazdan sonra en az bu kadar düşünülür
export const EK_SURE = 15000;          // ms: süre bitti ama karar yoksa bir kez eklenir
export const KARAR_GORME = 4000;       // ms: karar verilince sonucu herkes görsün diye sütun açık kalır
export const TEK_BEKLE = 30000;        // ms: tek kalan oyunda kopan bu kadar beklenir
export const SONUC_SURESI = 45;        // sn: tur sonu ekranında otomatik geçiş
export const EN_COK_UZUNLUK = 24;
const UZUN_SUTUNLAR = { dizi: 40, bahane: 60 };
export const uzunluk = (sutun) => UZUN_SUTUNLAR[sutun] || EN_COK_UZUNLUK;

export const PUAN = { tek: 20, benzersiz: 10, ortak: 5 };

// Ğ ile başlayan kelime yok, J ise çok zor: hiç gelmezler. Ö, Ü seyrek gelir.
// I ile İ tek harf sayılır: torbada yalnız İ durur, ekranda "I / İ" yazar.
export const HARFLER = 'ABCÇDEFGHİKLMNOÖPRSŞTUÜVYZ';
const AGIRLIK = { Ö: 0.4, Ü: 0.4 };
export const harfAdi = (harf) => (harf === 'İ' || harf === 'I' ? 'I / İ' : harf);

// ---------------------------------------------------------------- metin yardımcıları
export function temizle(metin, sutun) {
  const t = String(metin ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return Array.from(t).slice(0, uzunluk(sutun)).join('').trim();
}

// Aynı cevap mı: büyük-küçük harf, boşluk, noktalama ve Türkçe harf farkı sayılmaz (cicek = çiçek).
export function sade(metin) {
  return String(metin ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

const SAPKASIZ = { â: 'a', î: 'i', û: 'u', Â: 'A', Î: 'I', Û: 'U' };
const DUZ = { Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };

// Cevap harfle mi başlıyor? Türkçe harfi bilerek yazan birebir tutturmalı;
// düz harf yazan (c, s, o, u, i, I) Türkçe karşılığı için de sayılır: telefonda harfsiz yazana haksızlık olmasın.
export function harfeUyar(metin, harf) {
  let ilk = String(metin ?? '').normalize('NFC').replace(/^[^\p{L}]+/u, '').charAt(0);
  if (!ilk) return false;
  ilk = SAPKASIZ[ilk] || ilk;
  if (harf === 'İ' || harf === 'I') return 'ıiIİ'.includes(ilk);
  if ('çğıöşüÇĞİÖŞÜ'.includes(ilk)) return ilk.toLocaleUpperCase('tr-TR') === harf;
  return ilk.toUpperCase() === (DUZ[harf] || harf);
}

// 'bos' | 'kisa' (iki harften az: "F1", "!!!F1") | 'harf' (harfe uymuyor) | null (sorun yok)
export function kusur(metin, harf) {
  if (!sade(metin)) return 'bos';
  if ((String(metin).normalize('NFC').match(/\p{L}/gu) || []).length < 2) return 'kisa';
  return harfeUyar(metin, harf) ? null : 'harf';
}

// ---------------------------------------------------------------- ayar
export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { turSayisi: 5, sure: 90, sutunlar: [...VARSAYILAN_SUTUNLAR] } };
}

function kurucuDegilse(kimId, kurucuId, mesaj) {
  if (kurucuId && kimId !== kurucuId) throw new Error(mesaj);
}

export function ayarla(s, degisiklik, kimId, kurucuId) {
  if (s.faz !== 'ayar') return false;
  kurucuDegilse(kimId, kurucuId, 'Ayarları oda kurucusu seçiyor.');
  const gecerli = { turSayisi: TUR_SECENEKLER, sure: SURELER };
  for (const [k, v] of Object.entries(degisiklik)) {
    if (!gecerli[k]?.includes(v)) throw new Error('Geçersiz ayar.');
    s.ayar[k] = v;
  }
}

export function sutunDegistir(s, sutun, kimId, kurucuId) {
  if (s.faz !== 'ayar') return false;
  kurucuDegilse(kimId, kurucuId, 'Ayarları oda kurucusu seçiyor.');
  if (!SUTUNLAR[sutun]) throw new Error('Geçersiz sütun.');
  const secili = new Set(s.ayar.sutunlar);
  if (secili.has(sutun)) {
    if (secili.size <= EN_AZ_SUTUN) throw new Error(`En az ${EN_AZ_SUTUN} sütun kalmalı.`);
    secili.delete(sutun);
  } else {
    if (secili.size >= EN_COK_SUTUN) throw new Error(`En fazla ${EN_COK_SUTUN} sütun seçebilirsin.`);
    secili.add(sutun);
  }
  s.ayar.sutunlar = Object.keys(SUTUNLAR).filter((k) => secili.has(k)); // sıra hep aynı
}

export function harfSec(kullanilan, rastgele = Math.random) {
  const aday = [...HARFLER].filter((h) => !kullanilan.includes(h));
  const toplam = aday.reduce((t, h) => t + (AGIRLIK[h] || 1), 0);
  let r = rastgele() * toplam;
  for (const h of aday) {
    r -= AGIRLIK[h] || 1;
    if (r < 0) return h;
  }
  return aday[aday.length - 1];
}

export function basla(s, oyuncular, kimId, kurucuId, simdi = suan()) {
  if (s.faz !== 'ayar') return false;
  kurucuDegilse(kimId, kurucuId, 'Oyunu oda kurucusu başlatır.');
  if (oyuncular.length < BILGI.enAz) throw new Error(`En az ${BILGI.enAz} kişi gerekli.`);
  const katilan = oyuncular.slice(0, BILGI.enCok);
  Object.assign(s, {
    oyunId: simdi,
    katilimcilar: katilan.map((o) => o.id),
    kisiler: Object.fromEntries(katilan.map((o) => [o.id, { ad: o.ad, renk: o.renk, ...(o.emoji ? { emoji: o.emoji } : {}) }])),
    puan: Object.fromEntries(katilan.map((o) => [o.id, 0])),
    harfler: [],
    gecmis: [],
    tur: -1,
  });
  delete s.erken;
  turBaslat(s, simdi);
}

function turBaslat(s, simdi) {
  s.tur += 1;
  delete s.bitiren;
  if (s.tur >= s.ayar.turSayisi) { s.faz = 'bitti'; delete s.bitis; return; }
  s.harf = harfSec(s.harfler);
  s.harfler.push(s.harf);
  Object.assign(s, {
    faz: 'yaz',
    baslangic: simdi + HAZIR_SURESI,
    bitis: simdi + HAZIR_SURESI + s.ayar.sure * 1000,
    cevaplar: {},
    teslim: {},
    sutunNo: -1,
    kapali: {},   // kontrolü bitmiş sütunlar
    red: {},      // sütun → geçersiz sayılan cevaplar
  });
  sutunTemizle(s);
}

// Bakılan sütuna ait her şey
function sutunTemizle(s) {
  s.itiraz = {};   // cevap → itiraz edenler
  s.karar = {};    // cevap → kurucunun kararı (true: geçerli)
  s.uyarildi = {}; // süreyi uzatıp "Tamam"ları silmiş cevaplar (her biri bir kez)
  s.tamam = {};
  delete s.ek;
  delete s.gorme;
}

// Cevap metni anahtar olarak kullanılıyor: "constructor" gibi hazır adlar karışmasın
const al = (nesne, anahtar) => (nesne && Object.hasOwn(nesne, anahtar) ? nesne[anahtar] : undefined);

// ---------------------------------------------------------------- yaz
// an: ekranın çizildiği an { oyunId, tur, faz, sutunNo }. Bayat hamleler sessizce yok sayılır.
export const anOf = (s) => ({ oyunId: s.oyunId, tur: s.tur, faz: s.faz, sutunNo: s.sutunNo });
const ayniTur = (s, an) => s.oyunId === an.oyunId && s.tur === an.tur;
const ayniAn = (s, an) => ayniTur(s, an) && s.faz === an.faz && (s.faz !== 'kontrol' || s.sutunNo === an.sutunNo);

function katilimciOlmali(s, id) {
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
}

function yaz(s, id, cevaplar, sutunlar) {
  const eski = s.cevaplar[id] || {};
  for (const k of sutunlar) {
    if (cevaplar?.[k] === undefined) continue;
    const t = temizle(cevaplar[k], k);
    if (t) eski[k] = t; else delete eski[k];
  }
  s.cevaplar[id] = eski;
}

// Ara kayıt: telefon kararırsa ya da süre biterken yazılanlar kaybolmasın
export function kaydet(s, id, cevaplar, an, simdi = suan()) {
  if (!ayniTur(s, an) || s.faz !== 'yaz' || s.teslim[id] || simdi > s.bitis + TESLIM_PAYI) return false;
  katilimciOlmali(s, id);
  yaz(s, id, cevaplar, s.ayar.sutunlar);
}

export function eksikSutun(s, cevaplar) {
  return s.ayar.sutunlar.find((k) => kusur(temizle(cevaplar?.[k], k), s.harf)) || null;
}

export function bitir(s, id, cevaplar, an, mevcutlar, simdi = suan()) {
  if (!ayniTur(s, an) || s.faz !== 'yaz' || s.teslim[id] || simdi < s.baslangic || simdi > s.bitis) return false;
  katilimciOlmali(s, id);
  const eksik = eksikSutun(s, cevaplar);
  if (eksik) throw new Error(`Önce ${SUTUNLAR[eksik].ad} kutusunu harfe uygun doldur.`);
  yaz(s, id, cevaplar, s.ayar.sutunlar);
  s.teslim[id] = true;
  if (!s.bitiren) {
    s.bitiren = id;
    s.bitis = Math.min(s.bitis, simdi + BITIRDI_SURESI);
  }
  if (herkes(s, s.teslim, mevcutlar)) kontroleGec(s, mevcutlar, simdi);
}

// Süre bitince telefon yazabildiğini gönderir. Kontrol başladıktan sonra gelirse
// kontrolü bitmemiş bütün sütunlara (boş sanılıp atlananlar dahil) yine işlenir.
export function teslimEt(s, id, cevaplar, an, mevcutlar, simdi = suan()) {
  if (!ayniTur(s, an) || s.teslim[id] || (s.faz !== 'yaz' && s.faz !== 'kontrol')) return false;
  katilimciOlmali(s, id);
  if (s.faz === 'yaz') {
    yaz(s, id, cevaplar, s.ayar.sutunlar);
    s.teslim[id] = true;
    if (herkes(s, s.teslim, mevcutlar)) kontroleGec(s, mevcutlar, simdi);
    return;
  }
  const kalanlar = s.ayar.sutunlar.filter((k) => !s.kapali[k]);
  const sutun = s.ayar.sutunlar[s.sutunNo];
  const onceki = sade(s.cevaplar[id]?.[sutun]);
  // Geç gelen boş kutu, ara kayıtla ulaşmış cevabı silmesin
  yaz(s, id, Object.fromEntries(Object.entries(cevaplar || {}).filter(([k, v]) => temizle(v, k))), kalanlar);
  s.teslim[id] = true;
  if (sade(s.cevaplar[id][sutun]) !== onceki) cevapDegisti(s, simdi);
}

// Bakılan sütunda cevap sonradan değişti: ortadan kalkan cevabın itirazı silinir, herkes bir daha bakar
function cevapDegisti(s, simdi) {
  const { gruplar } = sutunCevaplari(s, s.ayar.sutunlar[s.sutunNo]);
  const duran = new Set(gruplar.map((g) => g.anahtar));
  for (const alan of [s.itiraz, s.karar, s.uyarildi]) {
    for (const k of Object.keys(alan)) if (!duran.has(k)) delete alan[k];
  }
  s.tamam = {};
  s.bitis = Math.max(s.bitis, simdi + ITIRAZ_SURESI);
}

// Odadakilerden (katılımcı olanların) hepsi işaretli mi? Odada kimse görünmüyorsa "hayır".
function herkes(s, alan, mevcutlar) {
  const ilgili = s.katilimcilar.filter((k) => mevcutlar.includes(k));
  return ilgili.length > 0 && ilgili.every((k) => alan[k]);
}

// ---------------------------------------------------------------- kontrol
// Bir sütunun cevapları: aynı yazanlar tek satırda; boş ve harfe uymayanlar ayrı (kendiliğinden 0).
export function sutunCevaplari(s, sutun) {
  const gruplar = [];
  const uymayan = [];
  const bos = [];
  for (const id of s.katilimcilar) {
    const metin = s.cevaplar[id]?.[sutun] || '';
    const k = kusur(metin, s.harf);
    if (k === 'bos') bos.push(id);
    else if (k === 'harf') uymayan.push({ id, metin });
    else {
      const anahtar = sade(metin);
      const g = gruplar.find((x) => x.anahtar === anahtar);
      if (g) g.sahipler.push(id);
      else gruplar.push({ anahtar, metin, sahipler: [id] });
    }
  }
  // Sıra her telefonda aynı olsun; oyuncu sırası yerine alfabe
  gruplar.sort((a, b) => a.anahtar.localeCompare(b.anahtar, 'tr'));
  return { gruplar, uymayan, bos };
}

// Başkasının cevabına itiraz edilir. O cevabı odadaki herkes yazdıysa sahipleri de edebilir.
export function itirazEdebilir(s, id, grup, mevcutlar) {
  if (!s.katilimcilar.includes(id)) return false;
  return !grup.sahipler.includes(id)
    || s.katilimcilar.every((k) => !mevcutlar.includes(k) || grup.sahipler.includes(k));
}

// Kurucunun kararını bekleyen cevaplar
export function bekleyenItirazlar(s) {
  return Object.keys(s.itiraz || {}).filter((k) => s.itiraz[k].length && al(s.karar, k) === undefined);
}

function kontroleGec(s, mevcutlar, simdi) {
  s.faz = 'kontrol';
  delete s.baslangic;
  s.sutunNo = -1;
  sonrakiSutun(s, mevcutlar, simdi);
}

// Bakılacak cevabı olmayan sütunlar geçilir ama kapanmaz: geç gelen cevap olursa sıra yine onlara gelir.
function sonrakiSutun(s, mevcutlar, simdi) {
  sutunTemizle(s);
  const acik = s.ayar.sutunlar.filter((k) => !s.kapali[k]);
  let sutun = acik.find((k) => sutunCevaplari(s, k).gruplar.length);
  // Hiç cevap görünmüyor ama birinin yazdıkları henüz gelmediyse bir sütun süresince beklenir
  const gelmeyen = s.katilimcilar.some((k) => mevcutlar.includes(k) && !s.teslim[k]);
  if (!sutun && gelmeyen && !Object.keys(s.kapali).length) sutun = acik[0];
  if (!sutun) { puanla(s, simdi); return; }
  s.sutunNo = s.ayar.sutunlar.indexOf(sutun);
  s.bitis = simdi + KONTROL_SURESI * 1000;
}

function sutunuKapat(s, mevcutlar, simdi) {
  const sutun = s.ayar.sutunlar[s.sutunNo];
  // Kararsız kalan itiraz geçerli sayılır: yalnız "geçersiz" denenler düşer
  s.red[sutun] = Object.keys(s.karar).filter((k) => s.karar[k] === false);
  s.kapali[sutun] = true;
  sonrakiSutun(s, mevcutlar, simdi);
}

// Herkes "Tamam" dedi, bekleyen itiraz yok ve son karar görülecek kadar durdu mu?
export function kapanabilir(s, mevcutlar, simdi = suan()) {
  return herkes(s, s.tamam, mevcutlar) && !bekleyenItirazlar(s).length && simdi >= (s.gorme || 0);
}

function sutunGrubu(s, anahtar) {
  return sutunCevaplari(s, s.ayar.sutunlar[s.sutunNo]).gruplar.find((g) => g.anahtar === anahtar);
}

export function itirazEt(s, id, anahtar, deger, an, mevcutlar, simdi = suan()) {
  if (!ayniAn(s, an) || s.faz !== 'kontrol') return false;
  katilimciOlmali(s, id);
  const grup = sutunGrubu(s, anahtar);
  if (!grup) return false;
  if (!itirazEdebilir(s, id, grup, mevcutlar)) throw new Error('Kendi cevabına itiraz edemezsin 🙂');
  if (al(s.karar, anahtar) !== undefined) throw new Error('Kurucu bu cevaba karar verdi.');
  const liste = al(s.itiraz, anahtar) || [];
  if (deger === liste.includes(id)) return false;
  const yeni = deger ? [...liste, id] : liste.filter((k) => k !== id);
  if (yeni.length) s.itiraz[anahtar] = yeni; else delete s.itiraz[anahtar];
  if (deger && !al(s.uyarildi, anahtar)) {
    // Cevap başına yalnız bir kez: "tamam" demiş olanlar da görsün, biraz düşünme payı kalsın
    s.uyarildi[anahtar] = true;
    for (const k of Object.keys(s.tamam)) if (k !== id && !grup.sahipler.includes(k)) delete s.tamam[k];
    s.bitis = Math.max(s.bitis, simdi + ITIRAZ_SURESI);
  }
}

// kurucuId: yazma anındaki oda kurucusu. Kurucu izleyici olsa da karar verir.
export function kararVer(s, id, anahtar, gecerli, an, kurucuId, simdi = suan()) {
  if (!ayniAn(s, an) || s.faz !== 'kontrol') return false;
  if (id !== kurucuId) throw new Error('Kararı oda kurucusu verir.');
  const onceki = al(s.karar, anahtar);
  if (!sutunGrubu(s, anahtar) || onceki === !!gecerli) return false;
  if (onceki === undefined) {
    if (!al(s.itiraz, anahtar)?.length) return false; // itiraz geri alınmış
    s.gorme = simdi + KARAR_GORME;
    s.bitis = Math.max(s.bitis, s.gorme);
  }
  s.karar[anahtar] = !!gecerli;
}

export function tamamDe(s, id, an, mevcutlar, simdi = suan()) {
  if (!ayniAn(s, an) || s.faz !== 'kontrol' || s.tamam[id]) return false;
  katilimciOlmali(s, id);
  s.tamam[id] = true;
  if (kapanabilir(s, mevcutlar, simdi)) sutunuKapat(s, mevcutlar, simdi);
}

// Oyunda tek kişi (ya da hiç kimse) kaldıysa oyun biter. bagliler: hâlâ beklenen kimlikler.
export function tekKaldi(s, oyunId, bagliler) {
  if (s.oyunId !== oyunId || !['yaz', 'kontrol', 'sonuc'].includes(s.faz)) return false;
  if (s.katilimcilar.filter((k) => bagliler.includes(k)).length >= BILGI.enAz) return false;
  s.faz = 'bitti';
  s.erken = true;
  delete s.bitis;
}

// ---------------------------------------------------------------- puan
export function turPuanlari(s) {
  const tablo = {};
  const kazanc = Object.fromEntries(s.katilimcilar.map((id) => [id, 0]));
  for (const sutun of s.ayar.sutunlar) {
    const red = s.red[sutun] || [];
    const hucre = {};
    const gecerli = []; // [id, anahtar]
    let dolduran = 0;   // geçersiz sayılanlar da sütunu doldurmuştu
    for (const id of s.katilimcilar) {
      const metin = s.cevaplar[id]?.[sutun] || '';
      let neden = kusur(metin, s.harf);
      if (!neden) {
        dolduran += 1;
        if (red.includes(sade(metin))) neden = 'red';
      }
      hucre[id] = { m: metin, p: 0 };
      if (neden) hucre[id].n = neden; else gecerli.push([id, sade(metin)]);
    }
    for (const [id, anahtar] of gecerli) {
      const p = dolduran === 1 ? PUAN.tek
        : gecerli.filter(([, a]) => a === anahtar).length > 1 ? PUAN.ortak : PUAN.benzersiz;
      hucre[id].p = p;
      kazanc[id] += p;
    }
    tablo[sutun] = hucre;
  }
  return { tablo, kazanc };
}

function puanla(s, simdi) {
  const { tablo, kazanc } = turPuanlari(s);
  for (const id of s.katilimcilar) s.puan[id] += kazanc[id];
  s.gecmis.push({ harf: s.harf, tablo, kazanc });
  s.faz = 'sonuc';
  s.bitis = simdi + SONUC_SURESI * 1000;
  s.cevaplar = {}; // geçmişte duruyor, iki kez taşımayalım
  sutunTemizle(s);
}

// ---------------------------------------------------------------- ilerleme
// Vakti gelen geçişi yapar. Çok telefon aynı anda çağırsa da an denetimi sayesinde yalnız biri işler.
// zorla: kurucunun "geç" düğmesi.
export function ilerle(s, an, mevcutlar, simdi = suan(), zorla = false) {
  if (!ayniAn(s, an)) return false;
  if (s.faz === 'yaz') {
    if (simdi < s.bitis + TESLIM_PAYI && !herkes(s, s.teslim, mevcutlar)) return false;
    kontroleGec(s, mevcutlar, simdi);
  } else if (s.faz === 'kontrol') {
    const bekleyen = bekleyenItirazlar(s).length > 0;
    if (zorla) {
      if (bekleyen) throw new Error('Önce itirazı karara bağla.');
    } else if (simdi >= s.bitis) {
      if (bekleyen && !s.ek) { s.ek = true; s.bitis = simdi + EK_SURE; return; }
    } else if (!kapanabilir(s, mevcutlar, simdi)) return false;
    sutunuKapat(s, mevcutlar, simdi);
  } else if (s.faz === 'sonuc') {
    if (!zorla && simdi < s.bitis) return false;
    turBaslat(s, simdi);
  } else {
    return false;
  }
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
}

export function siralama(s) {
  return [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]);
}

// Sıra numarası: aynı puanlılar aynı sırayı alır (1, 1, 3 …)
export function siraNo(s, id) {
  return 1 + s.katilimcilar.filter((o) => s.puan[o] > s.puan[id]).length;
}
