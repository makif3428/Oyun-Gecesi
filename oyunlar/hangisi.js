// "Hangisi Daha Olası?" oyun motoru. Puan yok; amaç gülmek ve masanın kararını görmek.
// İki soru tipi var:
//   kim  → "Kim … ?" Herkes masadan birini oylar (kendini de seçebilir).
//   yada → İki seçenek. Herkes birini seçer.
// Oyun sonunda herkesin kazandığı "unvanlar" ve en sıra dışı kişi gösterilir.

import { karistir } from '../yardim.js';

export const BILGI = {
  id: 'hangisi',
  ad: 'Hangisi Daha Olası?',
  simge: '🤔',
  renk: '#c77dff',
  enAz: 2,
  enCok: 8,
  aciklama: '"Kim ilk zombi olur?" Masada oylayın, sonuçlar ortaya dökülsün.',
};

export const TUR_SECENEKLER = [8, 12, 20];
export const MODLAR = [
  ['karisik', '🎲 Karışık'],
  ['kim', '👉 Kim daha olası?'],
  ['yada', '⚖️ Ya da'],
];

export const KIM = [
  'Zombi kıyametinde ilk kim ölür?', 'Kim en geç uyanır?', 'Gizlice en çok dizi izleyen kim?', 'Kim bir gün ünlü olur?',
  'Issız adada en uzun kim hayatta kalır?', 'En çok kim kaybolur?', 'En kötü yemeği kim yapar?', 'Telefonunu en çok kim kaybeder?',
  'En çok fotoğraf çeken kim?', 'Bir bilgi yarışmasında büyük ödülü kim kazanır?', 'En çok kim güler?', 'En kolay kim kandırılır?',
  'Kim ilk evlenir?', '10 yıl sonra en zengin kim olur?', 'Korku filminde ilk çığlığı kim atar?', 'En çok sesli mesajı kim atar?',
  'En uzun duşu kim alır?', 'Karaokede mikrofonu kim bırakmaz?', 'Bir sırrı en hızlı kim ağzından kaçırır?', 'Tartışmayı asla kaybetmeyen kim?',
  'En çok emoji kullanan kim?', 'Son lokmayı kim yer?', 'Yolda yabancıyla sohbete kim başlar?', 'Parayı en hızlı kim harcar?',
  'En çok kim uyur?', 'Kim bir gün astronot olur?', 'Yanlış kişiye mesaj atan kim olur?', 'Doğum günlerini kim unutur?',
  'Bir hayvanat bahçesinden hayvan kaçırmaya kim kalkar?', 'Kim kendi düğününe geç kalır?', 'Grubun annesi / babası kim?', 'En iyi sevgili kim olur?',
];

export const YADA = [
  ['Uçabilmek', 'Görünmez olmak'], ['Hep sıcak', 'Hep soğuk'], ['Deniz', 'Dağ'], ['Kedi', 'Köpek'], ['Çay', 'Kahve'],
  ['Geçmişe gitmek', 'Geleceğe gitmek'], ['Bir ay internetsiz', 'Bir yıl tatlısız'], ['Sabahçı olmak', 'Gece kuşu olmak'],
  ['Film', 'Dizi'], ['Pizza', 'Döner'], ['Yaz', 'Kış'], ['Şehirde yaşamak', 'Köyde yaşamak'],
  ['Herkesin aklını okumak', 'Hiç yalan söyleyememek'], ['Ünlü olmak', 'Zengin olmak'], ['Tek başına tatil', 'Kalabalık tatil'],
  ['Sınırsız yemek', 'Sınırsız uyku'], ['Hayvanlarla konuşmak', 'Bütün dilleri konuşmak'], ['Kitabı', 'Filmi'],
  ['Mesajlaşmak', 'Telefonla konuşmak'], ['Plaj tatili', 'Şehir turu'], ['Konser', 'Maç'], ['Tatlı', 'Tuzlu'],
  ['Bir gün hiç konuşamamak', 'Bir gün hiç susamamak'], ['Erken kalkıp spor', 'Geç kalkıp kahvaltı'],
  ['Her yere 10 dk geç kalmak', 'Her yere 1 saat erken gitmek'], ['Sürpriz parti', 'Planlı kutlama'],
];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { mod: 'karisik', turSayisi: 12 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli.');
  const kimler = karistir(KIM).map((soru) => ({ t: 'kim', soru }));
  const yadalar = karistir(YADA).map(([a, b]) => ({ t: 'yada', a, b }));
  let liste;
  if (s.ayar.mod === 'kim') liste = kimler;
  else if (s.ayar.mod === 'yada') liste = yadalar;
  else { liste = []; while (kimler.length || yadalar.length) { if (kimler.length) liste.push(kimler.shift()); if (yadalar.length) liste.push(yadalar.shift()); } }
  const katilimcilar = oyuncular.map((o) => o.id);
  Object.assign(s, {
    faz: 'oy',
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    sorular: liste.slice(0, s.ayar.turSayisi),
    tur: 0,
    oylar: {},
    gecmis: [],
  });
}

export function oyVer(s, id, secim, mevcutlar) {
  if (s.faz !== 'oy') throw new Error('Oylama kapandı.');
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  const soru = s.sorular[s.tur];
  if (soru.t === 'kim' && !s.katilimcilar.includes(secim)) throw new Error('Geçersiz oy.');
  if (soru.t === 'yada' && secim !== 0 && secim !== 1) throw new Error('Geçersiz oy.');
  if (s.oylar[id] === secim) return false;
  s.oylar[id] = secim;
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && s.oylar[k] === undefined);
  if (bekleyen.length === 0) ac(s);
}

export function sayim(oylar) {
  const n = {};
  for (const v of Object.values(oylar)) n[v] = (n[v] || 0) + 1;
  return n;
}

export function ac(s) {
  if (s.faz !== 'oy') return false;
  s.gecmis.push({ soru: s.sorular[s.tur], oylar: { ...s.oylar } });
  s.faz = 'sonuc';
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  s.tur++;
  s.oylar = {};
  s.faz = s.tur >= s.sorular.length ? 'bitti' : 'oy';
}

// Oyun sonu: kim sorularında en çok oyu alan(lar) o unvanı kazanır;
// ya-da sorularında azınlıkta kalma sayısı "sıra dışılık" puanıdır.
export function ozet(s) {
  const unvan = Object.fromEntries(s.katilimcilar.map((id) => [id, []]));
  const azinlik = Object.fromEntries(s.katilimcilar.map((id) => [id, 0]));
  for (const g of s.gecmis) {
    const n = sayim(g.oylar);
    const en = Math.max(0, ...Object.values(n));
    if (en === 0) continue;
    if (g.soru.t === 'kim') {
      for (const [id, k] of Object.entries(n)) if (k === en && unvan[id]) unvan[id].push(g.soru.soru);
    } else if ((n[0] || 0) !== (n[1] || 0)) {
      const cogunluk = (n[0] || 0) > (n[1] || 0) ? 0 : 1;
      for (const [id, v] of Object.entries(g.oylar)) if (v !== cogunluk && id in azinlik) azinlik[id]++;
    }
  }
  return { unvan, azinlik };
}
