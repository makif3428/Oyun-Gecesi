// "Casus Kim?" ekranları.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import { suan } from '../saat.js?v=1';
import * as m from './casus.js?v=3';
import { KATEGORILER } from './casus-kelimeler.js?v=3';

let kart = { tur: 0, acik: false };
let kartZamani;
const DONUS_MS = 350; // anim-kartlar.css'teki süreyle aynı
let sonBaglam = null;
const TEKRAR_MS = 6000;
const otoOylama = { tur: 0, zaman: 0 }; // tur = s.bitis: yeni oyunda da çakışmaz
let calinan = '';

function sureYazi(ms) {
  const sn = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
}

// Süre sayacı: ekranı baştan çizmeden sadece sayıyı günceller. Süre bitince oylamaya geçer.
setInterval(() => {
  const el = document.getElementById('casus-sure');
  if (!el || !sonBaglam) return;
  const tur = Number(el.dataset.bitis);
  const kalan = tur - suan();
  el.textContent = sureYazi(kalan);
  el.classList.toggle('az', kalan < 30000);
  // Yazılamazsa (ağ hatası) ekran konuşmada kalır, bir süre sonra yeniden denenir
  if (kalan > 0 || (otoOylama.tur === tur && Date.now() - otoOylama.zaman < TEKRAR_MS)) return;
  if (otoOylama.tur !== tur) sonBaglam.ses.bildirim();
  otoOylama.tur = tur;
  otoOylama.zaman = Date.now();
  sonBaglam.hamleSirali((s) => (s.bitis === tur ? m.oylamayaGec(s) : false));
}, 500);

export function ciz(c, s) {
  sonBaglam = c;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'konusma') return konusmaEkrani(c, s);
  if (s.faz === 'oylama') return oylamaEkrani(c, s);
  if (s.faz === 'tahmin') return tahminEkrani(c, s);
  return sonucEkrani(c, s);
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
// Odadan çıkmış ya da çevrimdışı
const kopuk = (c, id) => !c.oyuncular.some((o) => o.id === id) || (c.cevrimici.size > 0 && !c.cevrimici.has(id));

function ust(s, ek) {
  return h('div', { class: 'ilerleme' }, h('span', {}, `🕵️ Tur ${s.turNo}`), h('div', { class: 'esnek' }), ek);
}

function cipler(liste, aktif, sec) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', { type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), onclick: () => sec(id) }, yazi)));
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const az = c.oyuncular.length < m.BILGI.enAz;
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Herkes aynı gizli kelimeyi görür. ', h('b', {}, 'Casus'), ' göremez.'),
        h('li', {}, 'Sırayla birbirinize kelimeyle ilgili sorular sorun. Ne çok açık ne çok belirsiz!'),
        h('li', {}, 'Süre bitince casusu oylayın. Yakalanan casus kelimeyi bilirse yine kazanır.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kelime türü'),
      cipler([['karisik', '🎲 Karışık'], ...Object.entries(KATEGORILER).map(([id, k]) => [id, `${k.simge} ${k.ad}`])],
        s.ayar.kategori, (id) => c.hamle((s2) => m.ayarla(s2, { kategori: id }))),
      h('h3', {}, 'Konuşma süresi'),
      cipler(m.SURELER.map((d) => [d, `${d} dk`]), s.ayar.sure, (d) => c.hamle((s2) => m.ayarla(s2, { sure: d }))),
      az ? h('p', { class: 'ipucu uyari' }, `En az 3 kişi gerekli (şu an ${c.oyuncular.length}).`) : null,
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    c.donusDugmesi(),
  );
}

// ---------------------------------------------------------------- konuşma
// Kart dönüşü aç/kapa başına bir kez oynar; araya yeniden çizim girerse kaldığı yerden sürer.
function dondur(el) {
  const gecen = Date.now() - kart.donus;
  if (gecen < DONUS_MS) {
    el.classList.add('donuyor');
    el.style.setProperty('--rol-gecen', -gecen + 'ms');
  }
  return el;
}

function rolKarti(c, s) {
  if (kart.tur !== s.turNo) kart = { tur: s.turNo, acik: false };
  const ac = () => {
    kart.acik = !kart.acik;
    kart.donus = Date.now();
    clearTimeout(kartZamani);
    if (kart.acik) kartZamani = setTimeout(() => { kart.acik = false; kart.donus = Date.now(); c.yenidenCiz(); }, 7000);
    c.ses.tik();
    c.yenidenCiz();
  };
  const kat = KATEGORILER[s.kategori];
  const casusum = s.casus === c.ben.id;
  if (!kart.acik) {
    return dondur(h('button', { type: 'button', class: 'rol-kart kapali', onclick: ac },
      h('div', { class: 'rol-simge' }, '🙈'), h('b', {}, 'Kartını görmek için dokun'), h('small', {}, 'Ekranını kimseye gösterme!')));
  }
  // Casusun kartı da aynı düzende: yan bakan biri renkten, simgeden ya da boydan anlamasın
  return dondur(h('button', { type: 'button', class: 'rol-kart acik', onclick: ac },
    h('small', {}, casusum ? 'Gizli rolün' : 'Gizli kelime'),
    h('b', { class: 'rol-buyuk' }, casusum ? 'Casussun' : s.kelime),
    h('small', {}, `Kategori: ${kat.simge} ${kat.ad}`),
    h('small', {}, casusum ? 'Kelimeyi bul ama kendini fazla belli etme!' : 'Casusu bul ama kelimeyi fazla belli etme!'),
    h('span', { class: 'rol-gizle' }, 'Gizlemek için dokun'),
  ));
}

function konusmaEkrani(c, s) {
  const izleyici = !s.katilimcilar.includes(c.ben.id);
  return h('div', { class: 'sayfa' },
    ust(s, h('span', { id: 'casus-sure', class: 'sayac', 'data-bitis': s.bitis }, sureYazi(s.bitis - suan()))),
    izleyici
      ? h('div', { class: 'kutu ortali' }, h('p', {}, 'Bu tura sonradan geldin, izliyorsun. Bir sonraki turda sen de varsın!'))
      : rolKarti(c, s),
    h('div', { class: 'kutu ortali' },
      h('p', { class: 'ipucu' }, 'İlk soruyu soran'),
      h('div', { class: 'satir ortala' }, avatar(c.kisi(s.ilkSoran)), h('h2', { class: 'sifir' }, ad(c, s.ilkSoran))),
      h('p', { class: 'ipucu' }, 'Sonra soruyu cevaplayan kişi, başka birine soru sorar.'),
    ),
    h('div', { class: 'bekleme' }, s.katilimcilar.map((id) => h('div', { class: 'bekleyen' }, avatar(c.kisi(id), { kucuk: true }), ad(c, id)))),
    dugme('Oylamaya geç 🗳️', async () => {
      if (await onayla('Süre bitmeden oylamaya geçelim mi?', { evet: 'Geçelim' })) c.hamle((s2) => m.oylamayaGec(s2));
    }, 'genis'),
  );
}

// ---------------------------------------------------------------- oylama
function oylamaEkrani(c, s) {
  const izleyici = !s.katilimcilar.includes(c.ben.id);
  const oyum = s.oylar[c.ben.id];
  const mevcutlar = c.oyuncular.map((o) => o.id);
  const eksikVar = s.katilimcilar.some((k) => !s.oylar[k]);
  const kopukBekleniyor = s.katilimcilar.some((k) => !s.oylar[k] && kopuk(c, k));
  const tur = s.bitis;
  return h('div', { class: 'sayfa' },
    ust(s, h('span', { class: 'sayac' }, '🗳️')),
    h('div', { class: 'sonuc-baslik giris-anim' }, 'Sence casus kim?'),
    izleyici ? h('p', { class: 'ipucu ortali' }, 'Bu turda izliyorsun.') : h('div', { class: 'secenekler' },
      s.katilimcilar.filter((id) => id !== c.ben.id).map((id) => h('button', {
        type: 'button', class: 'secenek' + (oyum === id ? ' secili' : ''),
        onclick: () => { c.ses.tik(); c.hamle((s2) => m.oyVer(s2, c.ben.id, id, mevcutlar)); },
      }, avatar(c.kisi(id), { kucuk: true }), h('span', {}, c.kisi(id).ad))),
    ),
    h('div', { class: 'bekleme' }, s.katilimcilar.map((id) =>
      h('div', { class: 'bekleyen' + (s.oylar[id] ? ' tamam' : '') }, avatar(c.kisi(id), { kucuk: true }), s.oylar[id] ? '✓' : '…'))),
    eksikVar && (oyum || kopukBekleniyor)
      ? h('div', { class: 'alt-not' }, oyum ? 'Oyunu değiştirebilirsin. ' : null,
        h('button', {
          type: 'button', class: 'bag',
          onclick: async () => { if (await onayla('Oy vermeyenleri beklemeden sayalım mı?', { evet: 'Say' })) c.hamle((s2) => (s2.bitis === tur ? m.say(s2) : false)); },
        }, 'Beklemeden say'))
      : null,
  );
}

// ---------------------------------------------------------------- casusun son şansı
function tahminEkrani(c, s) {
  if (s.casus !== c.ben.id) {
    const tur = s.bitis;
    return h('div', { class: 'sayfa ortali' },
      h('div', { class: 'buyuk-simge' }, '😱'),
      h('div', { class: 'sonuc-baslik' }, `${c.kisi(s.casus).ad} yakalandı!`),
      avatar(c.kisi(s.casus)),
      h('p', { class: 'ipucu' }, 'Son şansı: kelimeyi tahmin ediyor… Bilirse yine kazanır.'),
      h('div', { class: 'nokta-yukleme' }, h('i'), h('i'), h('i')),
      kopuk(c, s.casus) ? [
        h('p', { class: 'ipucu' }, 'Casus bağlı görünmüyor.'),
        dugme('Beklemeden bitir', async () => {
          if (await onayla('Casusu beklemeden bitirelim mi? Tahmini yanlış sayılır.', { evet: 'Bitir' })) c.hamle((s2) => m.tahminiGec(s2, tur));
        }, 'genis'),
      ] : null,
    );
  }
  return h('div', { class: 'sayfa' },
    h('div', { class: 'sonuc-baslik giris-anim' }, 'Yakalandın! 😱'),
    h('p', { class: 'ortali' }, 'Son şansın: gizli kelime hangisiydi?'),
    h('div', { class: 'kelime-izgara' }, s.secenekler.map((k) => h('button', {
      type: 'button', class: 'secenek',
      onclick: async () => { if (await onayla(`"${k}" diyorsun, emin misin?`, { evet: 'Eminim' })) c.hamle((s2) => m.tahminEt(s2, c.ben.id, k)); },
    }, k))),
  );
}

// ---------------------------------------------------------------- sonuç
function sonucEkrani(c, s) {
  const casusKazandi = m.casusKazandi(s);
  const casusum = s.casus === c.ben.id;
  const kazandim = s.katilimcilar.includes(c.ben.id) && (casusum ? casusKazandi : !casusKazandi);
  const anahtar = 'casus-' + s.turNo;
  if (calinan !== anahtar) { calinan = anahtar; if (s.katilimcilar.includes(c.ben.id)) (kazandim ? c.ses.kazandi() : c.ses.yanlis()); }

  const r = s.sonuc;
  let aciklama;
  if (!r.yakalandi && r.berabere) aciklama = 'Oylar eşit çıktı, casus aradan sıyrıldı.';
  else if (!r.yakalandi && r.secilen) aciklama = `Yanlış kişiyi seçtiniz: ${ad(c, r.secilen)}.`;
  else if (!r.yakalandi) aciklama = 'Kimse oy vermedi, casus kaçtı.';
  else if (r.dogru) aciklama = 'Yakalandı ama kelimeyi bildi!';
  else if (r.kacti) aciklama = 'Yakalandı ve tahmin etmeden oyundan koptu. Tahmin yanlış sayıldı.';
  else aciklama = `Yakalandı ve "${r.tahmin}" dedi. Yanlış!`;

  const sayi = m.oySayilari(s);
  const sirali = [...s.katilimcilar].sort((a, b) => (s.puan[b] || 0) - (s.puan[a] || 0));

  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik' + (kazandim ? ' iyi' : '') }, casusKazandi ? '🕵️ Casus kazandı!' : '🎉 Casus yakalandı!'),
    h('div', { class: 'kutu ortali' },
      h('div', { class: 'satir ortala' }, h('span', { class: 'kz-zipla' }, avatar(c.kisi(s.casus))), h('h2', { class: 'sifir' }, `Casus: ${ad(c, s.casus)}`)),
      h('p', {}, 'Kelime: ', h('b', { class: 'vurgu-yazi' }, s.kelime)),
      h('p', { class: 'ipucu' }, aciklama),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Oylar'),
      s.katilimcilar.map((id) => h('div', { class: 'cift' },
        avatar(c.kisi(id), { kucuk: true }),
        h('span', { class: 'esnek' }, ad(c, id), id === s.casus ? ' 🕵️' : ''),
        h('b', {}, sayi[id] ? `${sayi[id]} oy` : '–'),
      )),
    ),
    h('div', { class: 'puanlar' }, sirali.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)), h('b', {}, s.puan[id] || 0)))),
    c.kurucu === c.ben.id
      ? dugme('Yeni tur 🔄', () => c.hamle((s2, d) => (d.kurucu === c.ben.id ? m.basla(s2, d.oyuncular) : false)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Yeni turu oda kurucusu başlatır.'),
    c.donusDugmesi(),
  ));
}
