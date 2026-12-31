// "Refleks Düellosu" ekranları. Zamanlama bu telefonda, yerel olarak yapılır.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './refleks.js';

const MADALYA = ['🥇', '🥈', '🥉'];
let sonBaglam = null;
let calinan = '';
let yerel = bosYerel();

function bosYerel() {
  return { anahtar: null, durum: 'bekle', baslangic: 0, zamanlayicilar: [], gonderildi: false, sonuc: null };
}
function sifirla() {
  yerel.zamanlayicilar.forEach(clearTimeout);
  yerel = bosYerel();
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const mevcutlar = () => sonBaglam.oyuncular.map((o) => o.id);

function turuKur(c, s) {
  sifirla();
  const t = s.turBilgi;
  yerel.anahtar = t.id;
  if (!s.katilimcilar.includes(c.ben.id)) { yerel.durum = 'izle'; return; }
  if (s.sonuclar[c.ben.id]) { yerel.gonderildi = true; yerel.durum = 'bitti'; return; }
  const z = (ms, fn) => yerel.zamanlayicilar.push(setTimeout(fn, ms));
  for (const an of t.tuzaklar) {
    z(an, () => {
      if (yerel.durum !== 'bekle') return;
      yerel.durum = 'tuzak';
      sonBaglam.yenidenCiz();
      z(380, () => { if (yerel.durum === 'tuzak') { yerel.durum = 'bekle'; sonBaglam.yenidenCiz(); } });
    });
  }
  z(t.gecikme, () => {
    if (yerel.durum !== 'bekle' && yerel.durum !== 'tuzak') return;
    yerel.durum = 'yesil';
    sonBaglam.yenidenCiz();
    yerel.baslangic = performance.now();
    // Tur ortasında lobiye dönüldüyse arena artık yok: "geç kaldın" sesi ve sonucu gitmesin.
    z(m.ZAMAN_ASIMI, () => { if (document.querySelector('.arena')) gonder(t.id, { durum: 'gec' }); });
  });
}

function gonder(turId, sonuc) {
  if (yerel.gonderildi || yerel.anahtar !== turId) return;
  yerel.gonderildi = true;
  yerel.sonuc = sonuc;
  yerel.durum = 'bitti';
  yerel.zamanlayicilar.forEach(clearTimeout);
  const c = sonBaglam;
  if (sonuc.ms != null) c.ses.tik(); else c.ses.yanlis();
  c.yenidenCiz();
  kaydet(turId, sonuc);
}

// Sonuç sıralı kuyruktan gider (başka hamle sürerken düşmez). Ağ hatasında undefined döner: yeniden dene.
// Aynı sonuç iki kez yazılmaz, motor ikinciyi reddeder. Tur değiştiyse vazgeçilir.
function kaydet(turId, sonuc) {
  const c = sonBaglam;
  c.hamleSirali((s2) => m.sonucGonder(s2, c.ben.id, turId, sonuc, mevcutlar())).then((yazildi) => {
    if (yazildi === undefined) setTimeout(() => { if (yerel.anahtar === turId) kaydet(turId, sonuc); }, 1200);
  });
}

function dokun(e, hedefeMi, s) {
  e.preventDefault();
  if (yerel.gonderildi || yerel.durum === 'izle') return;
  const turId = s.turBilgi.id;
  if (yerel.durum === 'yesil') {
    if (s.turBilgi.tip === 'hedef' && !hedefeMi) return; // ıska: sayma
    gonder(turId, { ms: performance.now() - yerel.baslangic });
  } else if (yerel.durum === 'bekle' || yerel.durum === 'tuzak') {
    gonder(turId, { durum: 'erken' });
  }
}

export function ciz(c, s) {
  sonBaglam = c;
  if (s.faz !== 'oyun' && yerel.anahtar) sifirla();
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'oyun') {
    if (yerel.anahtar !== s.turBilgi.id) turuKur(c, s);
    return oyunEkrani(c, s);
  }
  if (s.faz === 'tursonu') return turSonuEkrani(c, s);
  return bitisEkrani(c, s);
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ul', { class: 'kurallar' },
        h('li', {}, h('b', {}, 'Yeşil: '), 'ekran yeşile dönünce dokun.'),
        h('li', {}, h('b', {}, 'Tuzak: '), 'arada kırmızı flaşlar var, sadece yeşilde dokun.'),
        h('li', {}, h('b', {}, 'Hedef: '), '🎯 belirince tam üstüne dokun.'),
        h('li', {}, 'Erken basan o turu yakar. En hızlı 3 kişi 3-2-1 puan alır.'),
      ),
      h('p', { class: 'ipucu' }, 'Süreyi herkesin telefonu kendisi ölçer, internet hızı sonucu etkilemez.'),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Tur sayısı'),
      h('div', { class: 'cipler' }, m.TUR_SECENEKLER.map((n) => h('button', {
        type: 'button', class: 'cip' + (s.ayar.turSayisi === n ? ' aktif' : ''),
        onclick: () => c.hamle((s2) => m.ayarla(s2, { turSayisi: n })),
      }, String(n)))),
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    c.donusDugmesi(),
  );
}

// ---------------------------------------------------------------- oyun
function sonucYazi(r) {
  if (!r) return '…';
  if (r.ms != null) return `${r.ms} ms`;
  return r.durum === 'erken' ? 'erken' : 'geç';
}

function oyunEkrani(c, s) {
  const t = s.turBilgi;
  const ust = h('div', { class: 'ilerleme' },
    h('span', {}, `Tur ${s.tur + 1} / ${s.tipler.length}`),
    h('div', { class: 'cubuk' }, h('i', { style: { width: Math.round((100 * s.tur) / s.tipler.length) + '%' } })),
  );
  const tipKutusu = h('div', { class: 'tip-serit tip-' + t.tip }, h('b', {}, m.TIPLER[t.tip].ad), ' · ', m.TIPLER[t.tip].aciklama);

  if (yerel.durum === 'bitti' || yerel.durum === 'izle') {
    const r = s.sonuclar[c.ben.id] || (yerel.sonuc && (yerel.sonuc.ms != null ? { ms: Math.round(yerel.sonuc.ms) } : yerel.sonuc));
    let baslik = 'İzliyorsun 👀';
    if (r && r.ms != null) baslik = `${Math.max(60, r.ms)} ms ⚡`;
    else if (r && r.durum === 'erken') baslik = 'Erken bastın! 😬';
    else if (r) baslik = 'Geç kaldın 🐢';
    const eksik = s.katilimcilar.some((k) => !s.sonuclar[k]);
    return h('div', { class: 'sayfa' }, ust, tipKutusu,
      h('div', { class: 'arena bitti' }, h('div', { class: 'arena-yazi' }, baslik), h('small', {}, 'Diğerleri bekleniyor…')),
      h('div', { class: 'bekleme' }, s.katilimcilar.map((id) => h('div', { class: 'bekleyen' + (s.sonuclar[id] ? ' tamam' : '') },
        avatar(c.kisi(id), { kucuk: true }), s.sonuclar[id] ? '✓' : '…'))),
      eksik && yerel.durum === 'bitti'
        ? h('div', { class: 'alt-not' }, h('button', {
          type: 'button', class: 'bag',
          onclick: async () => { if (await onayla('Basmayanları beklemeden turu bitirelim mi?', { evet: 'Bitir' })) c.hamle((s2) => m.turBitir(s2)); },
        }, 'Beklemeden bitir'))
        : null,
    );
  }

  let arena;
  if (yerel.durum === 'yesil' && t.tip === 'hedef') {
    arena = h('div', { class: 'arena hedefli', onpointerdown: (e) => dokun(e, false, s) },
      h('div', {
        class: 'hedef', style: { left: t.hedef.x + '%', top: t.hedef.y + '%' },
        onpointerdown: (e) => { e.stopPropagation(); dokun(e, true, s); },
      }, '🎯'));
  } else if (yerel.durum === 'yesil') {
    arena = h('div', { class: 'arena yesil', onpointerdown: (e) => dokun(e, false, s) }, h('div', { class: 'arena-yazi' }, 'BAS!'));
  } else if (yerel.durum === 'tuzak') {
    arena = h('div', { class: 'arena tuzak', onpointerdown: (e) => dokun(e, false, s) }, h('div', { class: 'arena-yazi' }, '✋ DEĞİL!'));
  } else {
    arena = h('div', { class: 'arena bekle', onpointerdown: (e) => dokun(e, false, s) },
      h('div', { class: 'arena-yazi' }, 'Bekle…'), h('small', {}, 'Parmağın hazır olsun'));
  }
  return h('div', { class: 'sayfa' }, ust, tipKutusu, arena);
}

// ---------------------------------------------------------------- tur sonu
function siraListesi(c, s, sonuclar) {
  const sira = m.siralama(sonuclar);
  const digerleri = s.katilimcilar.filter((id) => !sira.includes(id));
  return h('div', { class: 'puanlar' },
    sira.map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', { class: 'madalya' }, MADALYA[i] || `${i + 1}.`),
      avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('span', { class: 'ms' }, `${sonuclar[id].ms} ms`),
      h('b', {}, i < 3 ? `+${3 - i}` : '+0'))),
    digerleri.map((id) => h('div', { class: 'puan soluk' + (id === c.ben.id ? ' ben' : '') },
      h('span', { class: 'madalya' }, sonuclar[id]?.durum === 'erken' ? '😬' : '🐢'),
      avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('span', { class: 'ms' }, sonucYazi(sonuclar[id])), h('b', {}, '+0'))),
  );
}

function puanTablosu(c, s) {
  const sirali = [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]);
  return h('div', { class: 'kutu' }, h('h3', {}, 'Toplam puan'),
    sirali.map((id) => h('div', { class: 'cift' }, avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)), h('b', {}, s.puan[id]))));
}

function turSonuEkrani(c, s) {
  const g = s.gecmis[s.gecmis.length - 1];
  const sira = m.siralama(g.sonuclar);
  const anahtar = 'refleks-' + s.tur + '-' + s.tipler.length + '-' + s.katilimcilar.join();
  if (calinan !== anahtar) { calinan = anahtar; if (sira[0] === c.ben.id) c.ses.dogru(); else c.ses.bildirim(); }
  const sonMu = s.tur + 1 >= s.tipler.length;
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik' + (sira[0] === c.ben.id ? ' iyi' : '') },
      sira[0] ? `${MADALYA[0]} ${ad(c, sira[0])} ${sira[0] === c.ben.id ? 'kazandın!' : 'kazandı!'}` : 'Kimse geçerli basamadı 😅'),
    siraListesi(c, s, g.sonuclar),
    puanTablosu(c, s),
    dugme(sonMu ? 'Sonuçları gör 🏁' : 'Sonraki tur →', () => c.hamle((s2) => m.sonraki(s2)), 'birincil genis'),
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const ist = m.istatistik(s);
  const sirali = [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a] || (ist[a].ort ?? 9999) - (ist[b].ort ?? 9999));
  const anahtar = 'refleks-bitti-' + s.gecmis.length + '-' + s.katilimcilar.join();
  if (calinan !== anahtar) { calinan = anahtar; c.ses.kazandi(); }
  const enHizli = s.katilimcilar.filter((id) => ist[id].en != null).sort((a, b) => ist[a].en - ist[b].en)[0];
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'ortali' },
      h('div', { class: 'kupa' }, '🏆'),
      h('p', { class: 'ipucu' }, 'Refleks şampiyonu'),
      h('div', { class: 'satir ortala' }, h('span', { class: 'kz-zipla' }, avatar(c.kisi(sirali[0]))), h('h1', {}, ad(c, sirali[0]))),
      enHizli ? h('p', {}, `En hızlı dokunuş: ${ad(c, enHizli)}, ${ist[enHizli].en} ms ⚡`) : null,
    ),
    h('div', { class: 'kutu' },
      h('div', { class: 'tablo-baslik' }, h('span', { class: 'esnek' }, 'Oyuncu'), h('span', {}, 'Puan'), h('span', {}, 'En iyi'), h('span', {}, 'Ort.')),
      sirali.map((id, i) => h('div', { class: 'tablo-satir' + (id === c.ben.id ? ' ben' : '') },
        h('span', { class: 'esnek' }, `${MADALYA[i] || i + 1 + '.'} ${ad(c, id)}`, ist[id].erken ? h('small', {}, ` (${ist[id].erken} erken)`) : null),
        h('b', {}, s.puan[id]),
        h('span', {}, ist[id].en != null ? ist[id].en : '–'),
        h('span', {}, ist[id].ort != null ? ist[id].ort : '–'),
      )),
    ),
    c.kurucu === c.ben.id
      ? dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => {
        if (d.kurucu !== c.ben.id) return false;
        d.oyunDurumu = m.yeniOyun(s2.ayar);
      }), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    c.donusDugmesi(),
  ), { satirlar: '.tablo-satir' });
}
