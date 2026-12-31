// "Amiral Battı" ekranları.
//
// Gizlilik: rakibin gemileri oyun bitene kadar hiçbir yerde çizilmez. Tahtalar yalnız "atis" dizisinden çizilir;
// gemi yerleri sadece kendi tahtamız için (ve oyun bitince iki tahta için) okunur.
// Yerleştirme taslağı bu telefonda tutulur (rakipten gelen güncelleme ekranı yeniden çizse de kaybolmaz),
// sayfa yenilenirse de depodan geri gelir.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import { depo, belirtme } from '../yardim.js';
import * as m from './amiral.js?v=1';

const TASLAK_ANAHTAR = 'og_amiral_taslak';
let sonBaglam = null;
let yerel = bosYerel(null);
let sesDurumu = { oyunId: null, no: 0 };
let animDurumu = { oyunId: null, no: 0, atis: null };

// Animasyon süreleri (ms). anim-amiral.css'teki sürelerle aynı tutulmalı.
const ANIM_SURE = { iska: 400, isabet: 350, batti: 340 };
const BATMA_ADIM = 90; // batan geminin kareleri arasındaki gecikme (5 karede toplam 700 ms)

function bosYerel(oyunId) {
  return { oyunId, slotlar: m.FILO.map((boyut) => ({ boyut, yer: null })), secili: 0, yatay: true };
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const kisiAdi = (c, id) => c.kisi(id).ad;
// "Ali" -> "Ali'nin", "Akif" -> "Akif'in" (belirtme ekinden türetilir: "Ali'yi", "Akif'i")
const tamlayan = (isim) => belirtme(isim).replace(/'y(?=.$)/, "'n") + 'n';

// ---------------------------------------------------------------- yerel taslak
function taslakKaydet(c) {
  depo.koy(TASLAK_ANAHTAR, JSON.stringify({
    oyunId: yerel.oyunId, kisi: c.ben.id, slotlar: yerel.slotlar, yatay: yerel.yatay,
  }));
}

function sonrakiSecili() {
  const i = yerel.slotlar.findIndex((sl) => !sl.yer);
  return i < 0 ? null : i;
}

function yerelHazirla(c, s) {
  if (yerel.oyunId === s.oyunId) return;
  yerel = bosYerel(s.oyunId);
  try {
    const kayit = JSON.parse(depo.al(TASLAK_ANAHTAR, 'null'));
    if (kayit && kayit.oyunId === s.oyunId && kayit.kisi === c.ben.id && Array.isArray(kayit.slotlar) && kayit.slotlar.length === m.FILO.length) {
      const sabit = [];
      kayit.slotlar.forEach((sl, i) => {
        const g = sl && sl.yer && { boyut: m.FILO[i], r: sl.yer.r, c: sl.yer.c, yatay: sl.yer.yatay };
        if (g && m.yerlestirilebilir(sabit, g)) { sabit.push(g); yerel.slotlar[i].yer = { r: g.r, c: g.c, yatay: g.yatay }; }
      });
      if (typeof kayit.yatay === 'boolean') yerel.yatay = kayit.yatay;
    }
  } catch { /* bozuk taslak: boş başla */ }
  yerel.secili = sonrakiSecili();
}

const gemiOlarak = (sl) => ({ boyut: sl.boyut, ...sl.yer });
const yerlesikler = () => yerel.slotlar.filter((sl) => sl.yer).map(gemiOlarak);

function slotHaritasi() {
  const harita = new Array(m.KARE).fill(-1);
  yerel.slotlar.forEach((sl, i) => {
    if (!sl.yer) return;
    for (const k of m.gemiHucreleri(gemiOlarak(sl))) harita[k] = i;
  });
  return harita;
}

// Yerleştirilmiş bir gemiyi eline al: tahtadan kalkar, seçili olur.
function elineAl(c, i) {
  const sl = yerel.slotlar[i];
  if (sl.yer) { yerel.yatay = sl.yer.yatay; sl.yer = null; }
  yerel.secili = i;
  taslakKaydet(c);
  c.yenidenCiz();
}

function kareyeDokun(c, kare) {
  const sahip = slotHaritasi()[kare];
  if (sahip >= 0) { c.ses.tik(); elineAl(c, sahip); return; }
  if (yerel.secili == null) { c.toast('Önce alttan bir gemi seç.'); return; }
  const sl = yerel.slotlar[yerel.secili];
  let r = Math.floor(kare / m.N);
  let k = kare % m.N;
  if (yerel.yatay) k = Math.min(k, m.N - sl.boyut); else r = Math.min(r, m.N - sl.boyut); // tahtadan taşıyorsa içeri kaydır
  const g = { boyut: sl.boyut, r, c: k, yatay: yerel.yatay };
  if (!m.yerlestirilebilir(yerlesikler(), g)) { c.toast('Buraya olmaz: gemiler birbirine değemez.'); c.ses.yanlis(); return; }
  sl.yer = { r, c: k, yatay: yerel.yatay };
  yerel.secili = sonrakiSecili();
  taslakKaydet(c);
  c.ses.tik();
  c.yenidenCiz();
}

function dondur(c) {
  if (yerel.secili == null) { c.toast('Döndürmek için önce bir gemi seç ya da tahtadan bir gemi al.'); return; }
  yerel.yatay = !yerel.yatay;
  taslakKaydet(c);
  c.yenidenCiz();
}

function rastgeleDiz(c) {
  const dizim = m.rastgeleDizim();
  yerel.slotlar.forEach((sl, i) => { sl.yer = { r: dizim[i].r, c: dizim[i].c, yatay: dizim[i].yatay }; });
  yerel.secili = null;
  taslakKaydet(c);
  c.ses.tik();
  c.yenidenCiz();
}

function temizle(c) {
  yerel.slotlar.forEach((sl) => { sl.yer = null; });
  yerel.secili = 0;
  taslakKaydet(c);
  c.yenidenCiz();
}

function hazirim(c) {
  const dizim = yerel.slotlar.every((sl) => sl.yer) ? yerel.slotlar.map(gemiOlarak) : null;
  const sonuc = m.dizilimDogrula(dizim);
  if (!sonuc.ok) { c.toast(dizim ? sonuc.hata : 'Önce beş gemiyi de diz.'); return; }
  c.hamle((s2) => m.hazir(s2, c.ben.id, dizim));
}

// ---------------------------------------------------------------- ses
function sesCal(c, s) {
  if (sesDurumu.oyunId !== s.oyunId) { sesDurumu = { oyunId: s.oyunId, no: s.atisNo }; return; } // yenileme: sessiz
  if (sesDurumu.no === s.atisNo || !s.son) return;
  sesDurumu.no = s.atisNo;
  const iska = s.son.sonuc === 'iska';
  const oynuyor = s.oyuncular.includes(c.ben.id);
  const benAtti = s.son.kim === c.ben.id;
  if (!oynuyor) { if (iska) c.ses.tik(); else c.ses.bildirim(); return; }
  if (s.faz === 'bitti') { if (benAtti) c.ses.kazandi(); else c.ses.yanlis(); return; }
  if (benAtti) { if (iska) c.ses.tik(); else c.ses.dogru(); } else if (iska) c.ses.bildirim(); else c.ses.yanlis();
}

// ---------------------------------------------------------------- atış animasyonu
// Batan geminin kareleri, yalnız atış dizisinden: gemiler birbirine değmediği için bitişik '3'ler tek gemidir.
function batanKareler(atis, kare) {
  const kareler = [kare];
  for (const adim of [-1, 1, -m.N, m.N]) {
    for (let k = kare + adim; k >= 0 && k < m.KARE && atis[k] === '3'; k += adim) {
      if (Math.abs(adim) === 1 && Math.floor(k / m.N) !== Math.floor(kare / m.N)) break;
      kareler.push(k);
    }
  }
  return kareler.sort((a, b) => a - b);
}

// Yeni atışı bir kez yakalar (sayfa yenilenince oynamaz).
function animYakala(s) {
  if (animDurumu.oyunId !== s.oyunId) { animDurumu = { oyunId: s.oyunId, no: s.atisNo, atis: null }; return; }
  if (animDurumu.no === s.atisNo || !s.son) return;
  animDurumu.no = s.atisNo;
  const { kim, kare, sonuc } = s.son;
  const hedef = m.rakibi(s, kim);
  const kareler = sonuc === 'batti' ? batanKareler(s.tahta[hedef].atis, kare) : [kare];
  const sure = ANIM_SURE[sonuc] + (kareler.length - 1) * BATMA_ADIM;
  animDurumu.atis = { hedef, sonuc, kareler, sure, basla: performance.now() };
}

// Bu tahtada süren animasyon. Araya yeni çizim girerse baştan değil, kaldığı yerden devam eder.
function tahtaAnimi(id) {
  const a = animDurumu.atis;
  if (!a || a.hedef !== id) return null;
  const gecen = performance.now() - a.basla;
  return gecen < a.sure ? { sonuc: a.sonuc, kareler: a.kareler, gecen } : null;
}

// ---------------------------------------------------------------- ortak parçalar
function bloklar(boyut, sinif = '') {
  return Array.from({ length: boyut }, () => h('i', { class: 'am-blok' + sinif }));
}

// Filo şeridi: kalan gemiler dolu, batanlar kırmızı.
function filoSeridi(s, id) {
  const kalan = m.kalanGemiler(s, id);
  const batik = [...s.batik[id]].sort((a, b) => b - a);
  return h('div', { class: 'am-filo', 'aria-label': `${kalan.length} gemi kaldı` },
    kalan.map((b) => h('span', { class: 'am-filo-gemi' }, bloklar(b))),
    batik.map((b) => h('span', { class: 'am-filo-gemi batik' }, bloklar(b, ' batik'))));
}

// Savaş / bitiş tahtası. Yalnız verilen "gemiler" kümesindeki kareler gemi olarak çizilir.
//   atis: 100 karakter; gemiler: Set | null; tikla: (kare) => void | null; son: son atılan kare | null;
//   anim: tahtaAnimi() sonucu
function tahta({ atis, gemiler = null, tikla = null, son = null, boyut = '', anim = null }) {
  const kareler = [];
  for (let i = 0; i < m.KARE; i++) {
    const ch = atis[i];
    let sinif = 'am-kare';
    if (ch === '1') sinif += ' iska';
    else if (ch === '2') sinif += ' isabet';
    else if (ch === '3') sinif += ' isabet batik';
    else if (ch === '4') sinif += ' oto';
    else if (gemiler && gemiler.has(i)) sinif += ' gemi';
    if (son === i) sinif += ' son';
    if (tikla && ch === '0') {
      kareler.push(h('button', {
        type: 'button', class: sinif + ' am-vur', 'aria-label': `${Math.floor(i / m.N) + 1}. satır ${(i % m.N) + 1}. sütun`,
        onclick: () => tikla(i),
      }));
    } else {
      const sira = anim ? anim.kareler.indexOf(i) : -1;
      kareler.push(sira < 0 ? h('div', { class: sinif }) : h('div', {
        class: `${sinif} am-anim-${anim.sonuc}`,
        style: { '--am-gecikme': `${Math.round(sira * BATMA_ADIM - anim.gecen)}ms` },
      }));
    }
  }
  const sarsil = anim && anim.sonuc === 'isabet';
  return h('div', {
    class: `am-tahta ${boyut}` + (sarsil ? ' am-sarsinti' : ''),
    style: sarsil ? { '--am-gecikme': `${Math.round(-anim.gecen)}ms` } : null,
  }, kareler);
}

const gemiKumesi = (s, id) => new Set(s.tahta[id].gemiler.flatMap((g) => g.hucreler));
const sonKare = (s, hedefId) => (s.son && m.rakibi(s, s.son.kim) === hedefId ? s.son.kare : null);

function oyuncuBaslik(c, id, ek) {
  return h('div', { class: 'am-baslik' },
    avatar(c.kisi(id), { kucuk: true }),
    h('b', { class: 'esnek' }, ad(c, id) === 'Sen' ? 'Senin filon' : `${tamlayan(kisiAdi(c, id))} filosu`),
    ek || null);
}

function ayrilanUyarisi(c, s) {
  const gidenler = s.oyuncular.filter((id) => !c.oyuncular.some((o) => o.id === id));
  if (!gidenler.length) return null;
  return h('div', { class: 'am-uyari' },
    h('b', {}, `${gidenler.map((id) => kisiAdi(c, id)).join(', ')} odadan çıktı.`),
    h('span', {}, 'Oyun bu haliyle sürmez.'),
    dugme('Oyunlara dön', c.lobiyeDon, 'birincil'));
}

function sonAtisYazisi(c, s) {
  const son = s.son;
  if (!son) return 'İlk atış için bekleniyor…';
  const boyutYazi = son.boyut ? `${son.boyut} kareli gemi` : '';
  const oynuyor = s.oyuncular.includes(c.ben.id);
  if (oynuyor && son.kim === c.ben.id) {
    return { iska: 'Iska 🌊', isabet: 'İsabet! 🎯', batti: `${boyutYazi} battı! 💥` }[son.sonuc];
  }
  if (oynuyor) {
    return { iska: 'Rakip ıskaladı 🌊', isabet: 'Gemine isabet etti 😬', batti: `Filondan ${boyutYazi} battı 💥` }[son.sonuc];
  }
  const kim = kisiAdi(c, son.kim);
  return { iska: `${kim} ıskaladı 🌊`, isabet: `${kim} vurdu 🎯`, batti: `${kim}, ${boyutYazi} batırdı 💥` }[son.sonuc];
}

// ---------------------------------------------------------------- giriş noktası
export function ciz(c, s) {
  sonBaglam = c;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'dizim') {
    return s.oyuncular.includes(c.ben.id) ? dizimEkrani(c, s) : izleyenDizim(c, s);
  }
  sesCal(c, s);
  animYakala(s);
  if (s.faz === 'savas') return s.oyuncular.includes(c.ben.id) ? savasEkrani(c, s) : izleyenSavas(c, s);
  return bitisEkrani(c, s);
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const mevcut = c.oyuncular.map((o) => o.id);
  const secim = m.gecerliSecim(s, mevcut);
  const kurucu = c.kurucu === c.ben.id;
  const fazla = mevcut.length > 2;
  return h('div', { class: 'sayfa am-sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, '10×10 tahtaya 5 gemi dizersin: 5, 4, 3, 3 ve 2 kareli. Gemiler birbirine değemez (çapraz da).'),
        h('li', {}, 'İkiniz de "Hazırım" deyince savaş başlar. Sırayla rakibin tahtasında bir kareye dokunup atış yaparsın.'),
        h('li', {}, 'İsabet edersen tekrar atarsın, ıskalarsan sıra rakibe geçer. Batan geminin çevresi kendiliğinden ıska olur.'),
        h('li', {}, 'Rakibin bütün gemilerini batıran kazanır.'),
      ),
    ),
    fazla
      ? h('div', { class: 'kutu' },
        h('h3', {}, 'Kim oynasın? (2 kişi)'),
        mevcut.map((id) => {
          const secili = secim.includes(id);
          return h('button', {
            type: 'button', class: 'am-secim' + (secili ? ' secili' : ''), disabled: !kurucu, 'aria-pressed': String(secili),
            onclick: () => c.hamle((s2, d) => m.secimDegistir(s2, c.ben.id, d.kurucu, id, d.oyuncular.map((o) => o.id))),
          }, avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)), h('span', { class: 'am-tik' }, secili ? '✓' : ''));
        }),
        h('p', { class: 'ipucu' }, kurucu ? 'Dokunarak oynayacak ikiliyi seç, diğerleri izler.' : 'Oynayacak ikiliyi oda kurucusu seçiyor, kalanlar izler.'),
      )
      : h('div', { class: 'kutu ortali' },
        secim.length === 2
          ? h('div', { class: 'satir ortala' }, avatar(c.kisi(secim[0])), h('b', {}, ad(c, secim[0])), '⚓', h('b', {}, ad(c, secim[1])), avatar(c.kisi(secim[1])))
          : h('p', { class: 'ipucu' }, 'Rakip lazım: odada iki kişi olmalı.')),
    kurucu
      ? h('button', {
        type: 'button', class: 'dugme birincil genis', disabled: secim.length !== 2,
        onclick: () => c.hamle((s2, d) => m.basla(s2, d.oyuncular, d.kurucu, c.ben.id)),
      }, 'Başla 🚢')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- dizim
function dizimTahtasi(c) {
  const harita = slotHaritasi();
  const kareler = harita.map((sahip, i) => h('button', {
    type: 'button', class: 'am-kare am-vur' + (sahip >= 0 ? ' gemi' : ''),
    'aria-label': `${Math.floor(i / m.N) + 1}. satır ${(i % m.N) + 1}. sütun` + (sahip >= 0 ? ', gemi (almak için dokun)' : ''),
    onclick: () => kareyeDokun(c, i),
  }));
  return h('div', { class: 'am-tahta' }, kareler);
}

function dizimEkrani(c, s) {
  yerelHazirla(c, s);
  const ben = c.ben.id;
  const rakip = m.rakibi(s, ben);
  const benHazir = s.tahta[ben].hazir;
  const rakipHazir = s.tahta[rakip].hazir;
  const rakipDurum = h('div', { class: 'am-rakip' },
    avatar(c.kisi(rakip), { kucuk: true, cevrimici: c.cevrimici.has(rakip) }),
    h('span', { class: 'esnek' }, `${kisiAdi(c, rakip)}: ` + (rakipHazir ? 'hazır ✓' : 'gemilerini diziyor…')));

  if (benHazir) {
    return h('div', { class: 'sayfa am-sayfa' },
      ayrilanUyarisi(c, s),
      h('div', { class: 'am-sira benim' }, 'Filon hazır ⚓'),
      tahta({ atis: s.tahta[ben].atis, gemiler: gemiKumesi(s, ben) }),
      rakipDurum,
      h('p', { class: 'ipucu ortali' }, 'Rakibin hazır olması bekleniyor. Savaş başlayınca ilk atan rastgele seçilir.'),
      dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
    );
  }

  const hepsiTamam = yerel.slotlar.every((sl) => sl.yer);
  const secili = yerel.secili != null ? yerel.slotlar[yerel.secili] : null;
  return h('div', { class: 'sayfa am-sayfa' },
    ayrilanUyarisi(c, s),
    h('div', { class: 'am-sira' },
      secili ? `${secili.boyut} kareli gemiyi yerleştir: bir kareye dokun` : hepsiTamam ? 'Hepsi yerinde! Hazırsan "Hazırım"a bas.' : 'Bir gemi seç'),
    dizimTahtasi(c),
    h('div', { class: 'am-tepsi' }, yerel.slotlar.map((sl, i) => h('button', {
      type: 'button', 'aria-label': `${sl.boyut} kareli gemi` + (sl.yer ? ' (yerleşti, almak için dokun)' : ''),
      class: 'am-gemi-dugme' + (yerel.secili === i ? ' secili' : '') + (sl.yer ? ' yerlesik' : ''),
      onclick: () => { c.ses.tik(); elineAl(c, i); },
    }, bloklar(sl.boyut)))),
    h('div', { class: 'satir am-araclar' },
      h('button', { type: 'button', class: 'dugme esnek', onclick: () => dondur(c), disabled: yerel.secili == null },
        `Döndür ⟳ ${yerel.yatay ? '(yatay)' : '(dikey)'}`),
      h('button', { type: 'button', class: 'dugme esnek', onclick: () => rastgeleDiz(c) }, 'Rastgele diz 🎲'),
    ),
    h('p', { class: 'ipucu ortali' }, 'Yerleşmiş gemiye dokunursan tahtadan kalkar, tekrar yerleştirebilirsin.'),
    rakipDurum,
    h('button', { type: 'button', class: 'dugme birincil genis', onclick: () => hazirim(c), disabled: !hepsiTamam }, 'Hazırım ✓'),
    yerel.slotlar.some((sl) => sl.yer) ? h('div', { class: 'alt-not' }, h('button', { type: 'button', class: 'bag', onclick: () => temizle(c) }, 'Hepsini kaldır')) : null,
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

function izleyenDizim(c, s) {
  return h('div', { class: 'sayfa am-sayfa' },
    ayrilanUyarisi(c, s),
    h('div', { class: 'am-sira' }, 'İzliyorsun 👀 Oyuncular gemilerini diziyor'),
    h('div', { class: 'kutu' }, s.oyuncular.map((id) => h('div', { class: 'cift' },
      avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('b', {}, s.tahta[id].hazir ? 'hazır ✓' : '…')))),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- savaş
function savasEkrani(c, s) {
  const ben = c.ben.id;
  const rakip = m.rakibi(s, ben);
  const benimSiram = s.sira === ben;
  const at = (kare) => c.hamle((s2) => m.at(s2, ben, kare));
  return h('div', { class: 'sayfa am-sayfa' },
    ayrilanUyarisi(c, s),
    h('div', { class: 'am-sira' + (benimSiram ? ' benim' : '') },
      benimSiram ? 'Senin sıran: rakibin tahtasına dokun' : `${kisiAdi(c, rakip)} atıyor…`),
    h('div', { class: 'am-son' }, sonAtisYazisi(c, s)),
    h('div', { class: 'am-baslik' },
      avatar(c.kisi(rakip), { kucuk: true, cevrimici: c.cevrimici.has(rakip) }),
      h('b', { class: 'esnek' }, `${kisiAdi(c, rakip)} (rakip)`),
      filoSeridi(s, rakip)),
    tahta({ atis: s.tahta[rakip].atis, tikla: benimSiram ? at : null, son: sonKare(s, rakip), anim: tahtaAnimi(rakip) }),
    oyuncuBaslik(c, ben, filoSeridi(s, ben)),
    tahta({ atis: s.tahta[ben].atis, gemiler: gemiKumesi(s, ben), son: sonKare(s, ben), boyut: 'am-kucuk', anim: tahtaAnimi(ben) }),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// İzleyici: iki tahta da yalnız atışlarla çizilir, gemi yeri gösterilmez.
function izleyenSavas(c, s) {
  return h('div', { class: 'sayfa am-sayfa' },
    ayrilanUyarisi(c, s),
    h('div', { class: 'am-sira' }, `İzliyorsun 👀 Sıra: ${kisiAdi(c, s.sira)}`),
    h('div', { class: 'am-son' }, sonAtisYazisi(c, s)),
    s.oyuncular.map((id) => [
      h('div', { class: 'am-baslik' }, avatar(c.kisi(id), { kucuk: true }), h('b', { class: 'esnek' }, `${tamlayan(kisiAdi(c, id))} filosu`), filoSeridi(s, id)),
      tahta({ atis: s.tahta[id].atis, son: sonKare(s, id), boyut: 'am-orta', anim: tahtaAnimi(id) }),
    ]),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const ben = c.ben.id;
  const oynuyor = s.oyuncular.includes(ben);
  const kazandim = s.kazanan === ben;
  const eksik = s.oyuncular.some((id) => !c.oyuncular.some((o) => o.id === id));
  const kurucu = c.kurucu === ben;
  return kutlama('am-bitti-' + s.oyunId, h('div', { class: 'sayfa am-sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' },
      oynuyor ? (kazandim ? '🏆 Kazandın! Filo senin!' : `💥 ${kisiAdi(c, s.kazanan)} kazandı`) : `🏆 ${kisiAdi(c, s.kazanan)} kazandı!`),
    kazananlar(c, [s.kazanan]),
    h('div', { class: 'kutu' }, s.oyuncular.map((id) => {
      const ist = m.istatistik(s, id);
      return h('div', { class: 'cift' }, avatar(c.kisi(id), { kucuk: true }),
        h('span', { class: 'esnek' }, ad(c, id) + (id === s.kazanan ? ' 🏆' : '')),
        h('small', { class: 'soluk' }, `${ist.atis} atış · ${ist.isabet} isabet`));
    })),
    s.oyuncular.map((id) => [
      h('div', { class: 'am-baslik' }, avatar(c.kisi(id), { kucuk: true }), h('b', { class: 'esnek' }, id === ben ? 'Senin tahtan' : `${tamlayan(kisiAdi(c, id))} tahtası`)),
      tahta({ atis: s.tahta[id].atis, gemiler: gemiKumesi(s, id), son: sonKare(s, id), boyut: 'am-orta', anim: tahtaAnimi(id) }),
    ]),
    oynuyor && !eksik
      ? dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => m.tekrar(s2, ben, d.oyuncular)), 'birincil genis')
      : eksik ? h('p', { class: 'ipucu ortali' }, 'Oyunculardan biri odadan çıkmış, tekrar oynanamaz.') : null,
    (kurucu || oynuyor) && c.oyuncular.length > 2
      ? dugme('Oyuncuları değiştir', () => c.hamle((s2, d) => m.ayaraDon(s2, ben, d.kurucu)), 'genis')
      : null,
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
