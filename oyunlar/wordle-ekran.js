// "Wordle" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './wordle.js?v=3';
import { SOZLUK } from './wordle-kelimeler.js?v=3';

const KLAVYE = [
  ['e', 'r', 't', 'y', 'u', 'ı', 'o', 'p', 'ğ', 'ü'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ş', 'i'],
  ['GIR', 'z', 'c', 'v', 'b', 'n', 'm', 'ö', 'ç', 'SIL'],
];
const HARFLER = new Set('abcçdefgğhıijklmnoöprsştuüvyz');
const buyuk = (w) => String(w).toLocaleUpperCase('tr');

let sonBaglam = null;
let sonDurum = null;
let yazi = '';
let uyari = null; // sözlükte olmayan kelime için onay bekleyen tahmin
let turAnahtari = '';
let calinanSon = '';
let sarsinti = false;
const sozlukler = {};
const acilan = new Map(); // satır -> ilk görüldüğü an; dönme animasyonu bir kez oynasın

function sozlukte(w) {
  const n = w.length;
  if (!sozlukler[n]) sozlukler[n] = new Set((SOZLUK[n] || '').split(' '));
  return sozlukler[n].has(w);
}

// Fiziksel klavye desteği (bilgisayarda oynarken)
document.addEventListener('keydown', (e) => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || s.faz !== 'tur' || !document.querySelector('.wd-sayfa')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.key === 'Enter') { e.preventDefault(); tus(c, s, 'GIR'); }
  else if (e.key === 'Backspace') { e.preventDefault(); tus(c, s, 'SIL'); }
  else {
    const h2 = m.kucuk(e.key);
    if (h2.length === 1 && HARFLER.has(h2)) { e.preventDefault(); tus(c, s, h2); }
  }
});

function oynuyorMuyum(c, s) {
  return s.oyuncular.includes(c.ben.id) && !s.sonuc[c.ben.id];
}

function tus(c, s, t) {
  if (!oynuyorMuyum(c, s)) return;
  if (uyari) {
    if (t === 'GIR') gonder(c, s, true);
    else if (t === 'SIL') { uyari = null; yazi = ''; c.yenidenCiz(); }
    return;
  }
  if (t === 'SIL') yazi = yazi.slice(0, -1);
  else if (t === 'GIR') { gonder(c, s, false); return; }
  else if (yazi.length < s.ayar.uzunluk) yazi += t;
  c.ses.tik();
  c.yenidenCiz();
}

function gonder(c, s, zorla) {
  if (yazi.length !== s.ayar.uzunluk) {
    c.toast(`${s.ayar.uzunluk} harf yazmalısın.`);
    sarsinti = true;
    c.yenidenCiz();
    return;
  }
  if (!zorla && !sozlukte(yazi)) {
    uyari = yazi;
    c.yenidenCiz();
    return;
  }
  const kelime = yazi;
  yazi = '';
  uyari = null;
  c.hamleSirali((s2) => m.tahminEt(s2, c.ben.id, kelime));
}

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'tur') {
    const anahtar = `${s.turNo}-${s.kelime}`;
    if (turAnahtari !== anahtar) { turAnahtari = anahtar; yazi = ''; uyari = null; }
    return turEkrani(c, s);
  }
  if (s.faz === 'turSonu') return turSonuEkrani(c, s);
  return bitisEkrani(c, s);
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const kurucuMu = (c) => c.kurucu === c.ben.id;

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi2]) =>
    h('button', {
      type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), disabled: kilitli && aktif !== id,
      onclick: kilitli ? null : () => sec(id),
    }, yazi2)));
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg));
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Herkes aynı gizli kelimeyi aynı anda arar.'),
        h('li', {}, 'Her tahminden sonra harfler boyanır: ', h('b', { class: 'wd-ornek y' }, 'yeşil'), ' doğru yerde, ', h('b', { class: 'wd-ornek s' }, 'sarı'), ' kelimede var ama yeri yanlış, ', h('b', { class: 'wd-ornek g' }, 'gri'), ' kelimede yok.'),
        h('li', {}, 'Az denemede bulan çok puan alır. Puan eşitse, daha hızlı bulan önde.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kelime uzunluğu'),
      cipler(m.UZUNLUKLAR.map((n) => [n, `${n} harf`]), s.ayar.uzunluk, (v) => ayarla({ uzunluk: v }), !kurucu),
      h('h3', {}, 'Deneme hakkı'),
      cipler(m.HAKLAR.map((n) => [n, `${n} hak`]), s.ayar.hak, (v) => ayarla({ hak: v }), !kurucu),
      h('h3', {}, 'Kaç tur?'),
      cipler(m.TURLAR.map((n) => [n, `${n} tur`]), s.ayar.tur, (v) => ayarla({ tur: v }), !kurucu),
      !kurucu ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🟩', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- tur
const RENK_SINIF = ['g', 's', 'y'];

function tablo(s, tahminler, { yazilan = null, kucukTablo = false, harfGizli = false } = {}) {
  const n = s.ayar.uzunluk;
  const satirlar = [];
  for (let i = 0; i < s.ayar.hak; i++) {
    const t = tahminler[i];
    const anahtar = `${turAnahtari}-${i}`;
    if (t && !kucukTablo && !acilan.has(anahtar)) acilan.set(anahtar, Date.now());
    const gecen = t && !kucukTablo ? Date.now() - acilan.get(anahtar) : 1e9;
    const yeni = gecen < 900;
    const hucreler = [];
    for (let j = 0; j < n; j++) {
      if (t) hucreler.push(h('span', { class: 'wd-kare ' + RENK_SINIF[t.r[j]] + (yeni ? ' acildi' : ''), style: yeni ? { '--gecikme': (j * 90 - gecen) + 'ms' } : null }, harfGizli ? '' : buyuk(t.k[j])));
      else if (i === tahminler.length && yazilan !== null) hucreler.push(h('span', { class: 'wd-kare yaz' + (yazilan[j] ? ' dolu' : '') }, buyuk(yazilan[j] || '')));
      else hucreler.push(h('span', { class: 'wd-kare bos' }));
    }
    satirlar.push(h('div', { class: 'wd-satir' + (i === tahminler.length && sarsinti && !kucukTablo ? ' sars' : ''), style: { '--n': n } }, hucreler));
  }
  return h('div', { class: 'wd-tablo' + (kucukTablo ? ' kucuk' : '') }, satirlar);
}

function harfDurumu(tahminler) {
  const d = {};
  for (const t of tahminler) [...t.k].forEach((h2, i) => { d[h2] = Math.max(d[h2] ?? -1, t.r[i]); });
  return d;
}

function klavye(c, s, tahminler) {
  const d = harfDurumu(tahminler);
  return h('div', { class: 'wd-klavye' }, KLAVYE.map((sira) => h('div', { class: 'wd-k-sira' }, sira.map((t) => {
    const ozel = t === 'GIR' || t === 'SIL';
    return h('button', {
      type: 'button',
      class: 'wd-tus' + (ozel ? ' genis' : '') + (d[t] !== undefined ? ' ' + RENK_SINIF[d[t]] : ''),
      onclick: () => tus(c, s, t),
    }, t === 'GIR' ? 'GİR' : t === 'SIL' ? '⌫' : buyuk(t));
  }))));
}

function turEkrani(c, s) {
  const benim = s.tahminler[c.ben.id] || [];
  const sonucum = s.sonuc[c.ben.id];
  const oyuncu = s.oyuncular.includes(c.ben.id);
  const digerleri = s.oyuncular.filter((id) => id !== c.ben.id);
  const bitiren = s.oyuncular.filter((id) => s.sonuc[id]).length;
  const tablom = tablo(s, benim, { yazilan: oyuncu && !sonucum ? (uyari || yazi) : null });
  sarsinti = false;

  return h('div', { class: 'sayfa wd-sayfa' },
    h('div', { class: 'ilerleme' }, h('span', {}, `🟩 ${s.turNo}. tur / ${s.ayar.tur}`), h('div', { class: 'esnek' }),
      h('span', {}, `${bitiren}/${s.oyuncular.length} bitirdi`)),
    oyuncu ? tablom : h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.'),
    uyari ? h('div', { class: 'wd-uyari' },
      h('b', {}, `"${buyuk(uyari)}" diye bir kelime sözlükte yok.`),
      h('div', { class: 'satir' },
        dugme('Sil', () => { uyari = null; yazi = ''; c.yenidenCiz(); }, 'esnek'),
        dugme('Yine de dene', () => gonder(c, s, true), 'birincil esnek'))) : null,
    sonucum ? h('div', { class: 'wd-sonucum' + (sonucum.cozdu ? ' iyi' : '') },
      sonucum.cozdu ? `Buldun! ${sonucum.deneme}. denemede, +${sonucum.puan}` : 'Hakların bitti 😕',
      h('small', {}, 'Diğerlerini bekliyoruz…')) : null,
    oyuncu && !sonucum && !uyari ? klavye(c, s, benim) : null,
    digerleri.length ? h('div', { class: 'wd-digerleri' }, digerleri.map((id) => h('div', { class: 'wd-diger' },
      h('div', { class: 'satir ortala-sol' }, avatar(c.kisi(id), { kucuk: true }), h('small', { class: 'esnek' }, ad(c, id)),
        s.sonuc[id] ? h('small', { class: s.sonuc[id].cozdu ? 'wd-ok' : 'soluk' }, s.sonuc[id].cozdu ? '✓' : '✗') : null),
      tablo(s, s.tahminler[id], { kucukTablo: true, harfGizli: true })))) : null,
    kurucuMu(c) && bitiren < s.oyuncular.length ? h('div', { class: 'alt-not' },
      h('button', { type: 'button', class: 'bag', onclick: () => c.hamle((s2) => m.turuBitir(s2)) }, 'Bekleme, turu bitir')) : null,
  );
}

// ---------------------------------------------------------------- tur sonu / bitiş
function sonucListesi(c, s, son) {
  return h('div', { class: 'kutu' }, h('h3', {}, 'Bu tur'),
    [...s.oyuncular].sort((a, b) => son.sonuc[b].puan - son.sonuc[a].puan || son.sonuc[a].ms - son.sonuc[b].ms).map((id) => {
      const r = son.sonuc[id];
      return h('div', { class: 'cift' }, avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
        h('small', { class: 'soluk' }, r.cozdu ? `${r.deneme}. deneme · ${Math.round(r.ms / 1000)} sn` : id === c.ben.id ? 'bulamadın' : 'bulamadı'),
        h('b', {}, r.puan ? `+${r.puan}` : '0'));
    }));
}

function genelSiralama(c, s, { kupa = false } = {}) {
  return h('div', { class: 'puanlar' }, m.siralama(s).map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
    h('span', {}, kupa && i === 0 ? '🏆' : `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
    h('b', {}, s.puan[id]))));
}

function kelimeKutusu(w) {
  return h('div', { class: 'wd-cevap' }, [...w].map((h2) => h('span', { class: 'wd-kare y' }, buyuk(h2))));
}

function turSonuEkrani(c, s) {
  const son = s.gecmis[s.gecmis.length - 1];
  const r = son.sonuc[c.ben.id];
  const anahtar = 'wd-' + son.tur;
  if (calinanSon !== anahtar && r) { calinanSon = anahtar; r.cozdu ? c.ses.dogru() : c.ses.yanlis(); }
  return h('div', { class: 'sayfa giris-anim' },
    h('p', { class: 'ortali ipucu' }, `${son.tur}. turun kelimesi`),
    kelimeKutusu(son.kelime),
    sonucListesi(c, s, son),
    h('h2', { class: 'bolum' }, 'Genel sıralama'),
    genelSiralama(c, s),
    dugme(`Sonraki tur (${s.turNo + 1}/${s.ayar.tur}) ▶`, () => c.hamle((s2) => m.sonrakiTur(s2)), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const anahtar = 'wd-bitti-' + s.gecmis.length;
  // Kimse tek kelime bulamadıysa kazanan yok.
  const bulunamadi = sira.every((id) => !s.puan[id]);
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; !bulunamadi && sira[0] === c.ben.id ? c.ses.kazandi() : c.ses.bildirim(); }
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    bulunamadi
      ? h('div', { class: 'sonuc-baslik' }, 'Kimse bulamadı 😅')
      : h('div', { class: 'sonuc-baslik iyi' }, `🏆 ${ad(c, sira[0])} ${sira[0] === c.ben.id ? 'kazandın' : 'kazandı'}!`),
    bulunamadi ? null : kazananlar(c, [sira[0]]),
    genelSiralama(c, s, { kupa: !bulunamadi }),
    h('div', { class: 'kutu' }, h('h3', {}, 'Kelimeler'),
      s.gecmis.map((g) => h('div', { class: 'cift' }, h('span', { class: 'esnek' }, `${g.tur}. ${buyuk(g.kelime)}`),
        h('small', { class: 'soluk' }, `${s.oyuncular.filter((id) => g.sonuc[id].cozdu).length}/${s.oyuncular.length} buldu`)))),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
