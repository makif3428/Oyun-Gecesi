// "Aynı Kafa" oyun motoru.
// Herkes aynı soruya gizlice yazılı cevap verir. Aynı cevabı verenler gruplanır;
// bir gruptaki herkes (grup büyüklüğü - 1) puan alır. Farklı yazılmış aynı cevaplar
// sonuç ekranında elle birleştirilebilir ("elma" / "elmaa").

import { karistir } from '../yardim.js';

export const BILGI = {
  id: 'aynikafa',
  ad: 'Aynı Kafa',
  simge: '🧠',
  renk: '#ffb347',
  enAz: 2,
  enCok: 8,
  aciklama: 'Herkes gizlice yazar. Aynı cevabı verenler puan kapar!',
};

export const TUR_SECENEKLER = [6, 10, 15];

export const SORULAR = [
  'Bir meyve söyle', 'Bir renk söyle', 'Bir hayvan söyle', 'Bir şehir söyle', 'Bir futbol takımı söyle',
  'Kahvaltıda olmazsa olmaz bir şey', 'Bir dizi ya da film', 'Bir şarkıcı söyle', 'Bir süper kahraman söyle',
  'Okuldaki en sevilen ders', 'Bir tatlı söyle', 'Bir sebze söyle', 'Bir meslek söyle', 'Bir ülke söyle',
  '1 ile 10 arasında bir sayı', 'Haftanın bir günü', 'Bir içecek söyle', 'Telefonda en çok açılan uygulama',
  'Bir spor dalı söyle', 'Bir çiçek söyle', 'Bir müzik aleti söyle', 'Mutfakta bulunan bir şey',
  'Plajda görülen bir şey', 'Bir doğum günü hediyesi', 'Kırmızı bir şey', 'Soğuk bir şey', 'Bir kuş söyle',
  'Bir böcek söyle', 'Bir araba markası', 'Bir Türk yemeği', 'Bir fast food yemeği', 'Bir giysi söyle',
  'Bir okul eşyası', 'Gökyüzünde görülen bir şey', 'Uyumadan önce yapılan bir şey', 'Bir masal karakteri',
  'Bir çizgi film', 'Bir peynir çeşidi', 'Kışın giyilen bir şey', 'Bir burç söyle', 'Bir gezegen söyle',
  'Bir tatil yeri', 'İlk buluşma için bir yer', 'Bir kahve çeşidi', 'Sarı bir şey', 'Bir oyun söyle',
  'Bir sosyal medya uygulaması', 'Bir kuruyemiş', 'Çantada taşınan bir şey', 'Bir bayram yemeği',
  'Bir hayal mesleği', 'Bir korku filmi yaratığı', 'Yazın yapılan bir şey', 'Bir çorba çeşidi',
  'Banyoda bulunan bir şey', 'Bir pizza malzemesi', 'Bir dondurma çeşidi', 'Bir deniz canlısı',
];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { turSayisi: 10 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli.');
  const katilimcilar = oyuncular.map((o) => o.id);
  Object.assign(s, {
    faz: 'yaz',
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    sorular: karistir(SORULAR).slice(0, s.ayar.turSayisi),
    tur: 0,
    cevaplar: {},
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    gecmis: [],
  });
}

// Karşılaştırma için sadeleştir: küçük harf, şapkasız, noktalama ve boşluk yok.
export function sade(metin) {
  return String(metin)
    .toLocaleLowerCase('tr-TR')
    .replace(/[âà]/g, 'a').replace(/[îì]/g, 'i').replace(/[ûù]/g, 'u')
    .replace(/[^0-9a-zçğıöşü]/g, '');
}

export function cevapVer(s, id, metin, mevcutlar) {
  if (s.faz !== 'yaz') throw new Error('Bu soru kapandı.');
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  const temiz = String(metin || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!sade(temiz)) throw new Error('Bir şey yazmalısın 🙂');
  if (s.cevaplar[id] === temiz) return false;
  s.cevaplar[id] = temiz;
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && s.cevaplar[k] === undefined);
  if (bekleyen.length === 0) ac(s);
}

export function ac(s) {
  if (s.faz !== 'yaz') return false;
  const gruplar = {};
  for (const id of s.katilimcilar) {
    const c = s.cevaplar[id];
    if (c === undefined) continue;
    (gruplar[sade(c)] ??= []).push(id);
  }
  s.gecmis.push({
    soru: s.sorular[s.tur],
    cevaplar: { ...s.cevaplar },
    gruplar: Object.values(gruplar).sort((a, b) => b.length - a.length),
  });
  puanHesapla(s);
  s.faz = 'sonuc';
}

export function puanHesapla(s) {
  for (const id of s.katilimcilar) s.puan[id] = 0;
  for (const g of s.gecmis) for (const grup of g.gruplar) for (const id of grup) s.puan[id] += grup.length - 1;
}

// Son turdaki iki grubu "aslında aynı cevap" diye birleştir.
export function birlestir(s, i, j) {
  if (s.faz !== 'sonuc' || i === j) return false;
  const g = s.gecmis[s.gecmis.length - 1];
  if (!g.gruplar[i] || !g.gruplar[j]) return false;
  const yeni = [...g.gruplar[i], ...g.gruplar[j]];
  g.gruplar = g.gruplar.filter((_, k) => k !== i && k !== j);
  g.gruplar.push(yeni);
  g.gruplar.sort((a, b) => b.length - a.length);
  puanHesapla(s);
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  s.tur++;
  s.cevaplar = {};
  s.faz = s.tur >= s.sorular.length ? 'bitti' : 'yaz';
}

// En çok eşleşen ikililer
export function ikililer(s) {
  const sayac = {};
  for (const g of s.gecmis) {
    for (const grup of g.gruplar) {
      for (let a = 0; a < grup.length; a++) {
        for (let b = a + 1; b < grup.length; b++) {
          const k = [grup[a], grup[b]].sort().join('|');
          sayac[k] = (sayac[k] || 0) + 1;
        }
      }
    }
  }
  return Object.entries(sayac).map(([k, n]) => ({ ikili: k.split('|'), n })).sort((x, y) => y.n - x.n);
}
