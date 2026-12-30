// "Tabu" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → hazir → anlatim → turSonu → hazir … → bitti
// İki takım sırayla anlatır. Anlatıcı kartı görür, kendi takımı tahmin eder.
// Karşı takım kartı görür ve yasaklı kelime söylenirse "Tabu!" der; onaylanana kadar süre durur.
// Doğru +1, tabu −1, pas 0.

import { karistir } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { KARTLAR } from './tabu-kartlar.js?v=3';

export const BILGI = {
  id: 'tabu',
  ad: 'Tabu',
  simge: '🚫',
  renk: '#ec5a45',
  enAz: 4,
  enCok: 8,
  aciklama: 'Yasaklı kelimeleri kullanmadan anlat, takımın bilsin.',
};

export const SURELER = [60, 90, 120];
export const PASLAR = [3, -1]; // -1 = sınırsız
export const HEDEFLER = [20, 30, 50];
export const TUR_SAYILARI = [3, 5, 8];
export const TAKIM_ADLARI = ['Kırmızı', 'Mavi'];

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : { sure: 60, pas: 3, bitis: 'puan', hedef: 30, turSayisi: 5 },
    takimlar: [[], []],
    puan: [0, 0],
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

// ---------------------------------------------------------------- takımlar
export function takimim(s, id) {
  if (s.takimlar[0].includes(id)) return 0;
  if (s.takimlar[1].includes(id)) return 1;
  return -1;
}

// Odadan çıkanları takımlardan sil, takımsızları az kişili takıma ekle.
export function takimlariDuzenle(s, oyuncular) {
  const idler = oyuncular.map((o) => o.id);
  const once = JSON.stringify(s.takimlar);
  s.takimlar = s.takimlar.map((t) => t.filter((id) => idler.includes(id)));
  for (const id of idler) {
    if (takimim(s, id) >= 0) continue;
    const t = s.takimlar[0].length <= s.takimlar[1].length ? 0 : 1;
    s.takimlar[t].push(id);
  }
  if (JSON.stringify(s.takimlar) === once) return false;
}

export function karistirTakimlar(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  const liste = karistir(oyuncular.map((o) => o.id));
  const yari = Math.ceil(liste.length / 2);
  s.takimlar = [liste.slice(0, yari), liste.slice(yari)];
}

export function takimDegistir(s, id) {
  if (s.faz !== 'ayar') throw new Error('Takımlar oyun başlamadan değişir.');
  const t = takimim(s, id);
  if (t < 0) return false;
  s.takimlar[t] = s.takimlar[t].filter((x) => x !== id);
  s.takimlar[1 - t].push(id);
}

// ---------------------------------------------------------------- akış
export function basla(s, oyuncular) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  takimlariDuzenle(s, oyuncular);
  if (s.takimlar[0].length < 2 || s.takimlar[1].length < 2) throw new Error('Her takımda en az 2 kişi olmalı.');
  Object.assign(s, {
    faz: 'hazir',
    puan: [0, 0],
    siraTakim: Math.random() < 0.5 ? 0 : 1,
    anlaticiNo: [0, 0],
    turSayaci: [0, 0],
    turNo: 0,
    kullanilan: s.kullanilan || [],
    gecmis: [],
    anlatilan: {}, // kişi → bildirdiği kart sayısı
    kisiler: { ...(s.kisiler || {}), ...Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])) },
    kart: null,
    turKartlari: [],
    duraklat: null,
  });
}

export function anlatici(s) {
  const t = s.takimlar[s.siraTakim];
  if (!t.length) return null;
  return t[s.anlaticiNo[s.siraTakim] % t.length];
}

// Sıradaki anlatıcı bağlı değilse: aynı takımda bağlı başka biri, yoksa öbür takım.
// Öbür takım zaten bir tur öndeyse bu takımın turu yanar (tur sayıları hep yakın kalsın, oyun bitebilsin).
export function siradakineGec(s, bagli) {
  const t = s.siraTakim;
  const liste = s.takimlar[t];
  for (let k = 1; k < liste.length; k++) {
    if (bagli.includes(liste[(s.anlaticiNo[t] + k) % liste.length])) { s.anlaticiNo[t] += k; return; }
  }
  if (s.turSayaci[1 - t] > s.turSayaci[t]) s.turSayaci[t] += 1;
  s.siraTakim = 1 - t;
}

// bagli: odada ve çevrimiçi olanlar. beklenen: düğmeye basıldığında ekranda görünen sıra (iki kişi basınca iki kez atlamasın).
export function anlaticiyiGec(s, beklenen, bagli) {
  if (s.faz !== 'hazir') return false;
  if (s.turNo !== beklenen.turNo || s.siraTakim !== beklenen.takim || anlatici(s) !== beklenen.anlatan) return false;
  if (bagli.includes(beklenen.anlatan)) return false;
  siradakineGec(s, bagli);
  if (oyunBittiMi(s)) s.faz = 'bitti';
}

function kartCek(s) {
  if (s.kullanilan.length >= KARTLAR.length - 5) s.kullanilan = [];
  const bos = [];
  for (let i = 0; i < KARTLAR.length; i++) if (!s.kullanilan.includes(i)) bos.push(i);
  const i = karistir(bos)[0];
  s.kullanilan.push(i);
  s.kart = i;
}

export function turuBaslat(s, id, simdi = suan()) {
  if (s.faz !== 'hazir') return false;
  if (id !== anlatici(s)) throw new Error('Turu anlatıcı başlatır.');
  s.faz = 'anlatim';
  s.turNo += 1;
  s.bitis = simdi + s.ayar.sure * 1000;
  s.pasKalan = s.ayar.pas;
  s.turKartlari = [];
  s.duraklat = null;
  s.turOncePuan = s.puan[s.siraTakim];
  kartCek(s);
}

function anlatimda(s, simdi) {
  if (s.faz !== 'anlatim') throw new Error('Tur bitti.');
  if (s.duraklat) throw new Error('Tabu kontrol ediliyor, süre durdu.');
  if (simdi > s.bitis + 400) throw new Error('Süre bitti.');
}

export function dogru(s, id, simdi = suan()) {
  anlatimda(s, simdi);
  if (id !== anlatici(s)) throw new Error('Doğruya anlatıcı basar.');
  s.turKartlari.push({ kart: s.kart, sonuc: 'dogru' });
  s.puan[s.siraTakim] += 1;
  s.anlatilan[id] = (s.anlatilan[id] || 0) + 1;
  kartCek(s);
}

export function pas(s, id, simdi = suan()) {
  anlatimda(s, simdi);
  if (id !== anlatici(s)) throw new Error('Pası anlatıcı geçer.');
  if (s.pasKalan === 0) throw new Error('Pas hakkın bitti.');
  if (s.pasKalan > 0) s.pasKalan -= 1;
  s.turKartlari.push({ kart: s.kart, sonuc: 'pas' });
  kartCek(s);
}

// Karşı takımdan biri "Tabu!" der: süre durur, o kişi onaylayana kadar bekler.
export function tabuDe(s, id, simdi = suan()) {
  anlatimda(s, simdi);
  if (takimim(s, id) !== 1 - s.siraTakim) throw new Error('Tabu\'ya karşı takım basar.');
  s.duraklat = { kim: id, kalan: Math.max(0, s.bitis - simdi), kart: s.kart };
}

// evet: tabu sayılır. Vazgeçmeyi tabu diyen ya da anlatıcı yapabilir (biri ekrandan ayrılırsa oyun takılmasın).
export function tabuKarar(s, id, evet, simdi = suan()) {
  if (s.faz !== 'anlatim' || !s.duraklat) return false;
  const d = s.duraklat;
  if (evet && id !== d.kim) throw new Error('Tabu\'yu basan onaylar.');
  if (!evet && id !== d.kim && id !== anlatici(s)) throw new Error('Tabu\'yu basan karar verir.');
  if (evet && d.kart === s.kart) {
    s.turKartlari.push({ kart: s.kart, sonuc: 'tabu', kim: d.kim });
    s.puan[s.siraTakim] = Math.max(0, s.puan[s.siraTakim] - 1); // puan eksiye düşmez
    kartCek(s);
  }
  s.bitis = simdi + d.kalan;
  s.duraklat = null;
}

// "Tabu!" diyenin telefonu kapandıysa duraklamayı herkes kaldırabilir.
export function duraklatmayiKaldir(s, kim, bagli, simdi = suan()) {
  if (s.faz !== 'anlatim' || !s.duraklat || s.duraklat.kim !== kim || bagli.includes(kim)) return false;
  s.bitis = simdi + s.duraklat.kalan;
  s.duraklat = null;
}

export function sureBitti(s, simdi = suan()) {
  if (s.faz !== 'anlatim' || s.duraklat || simdi < s.bitis) return false;
  // Ekrandaki son kart sayılmaz, desteye geri döner
  s.kullanilan = s.kullanilan.filter((i) => i !== s.kart);
  const takim = s.siraTakim;
  s.gecmis.push({ takim, anlatici: anlatici(s), kartlar: s.turKartlari, kazanc: s.puan[takim] - (s.turOncePuan ?? s.puan[takim]) });
  s.turSayaci[takim] += 1;
  s.anlaticiNo[takim] += 1;
  s.kart = null;
  s.faz = oyunBittiMi(s) ? 'bitti' : 'turSonu';
}

function oyunBittiMi(s) {
  const esit = s.turSayaci[0] === s.turSayaci[1];
  if (!esit) return false; // iki takım da eşit sayıda anlatsın
  if (s.ayar.bitis === 'puan') return Math.max(...s.puan) >= s.ayar.hedef && s.puan[0] !== s.puan[1];
  return s.turSayaci[0] >= s.ayar.turSayisi;
}

export function sonrakiTur(s, oyuncular) {
  if (s.faz !== 'turSonu') return false;
  takimlariDuzenle(s, oyuncular);
  s.kisiler = { ...s.kisiler, ...Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])) };
  s.siraTakim = 1 - s.siraTakim;
  s.turKartlari = [];
  s.faz = 'hazir';
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  s.faz = 'ayar';
  s.puan = [0, 0];
}

export function kazanan(s) {
  if (s.puan[0] === s.puan[1]) return -1;
  return s.puan[0] > s.puan[1] ? 0 : 1;
}
