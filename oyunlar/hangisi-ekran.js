// "Hangisi Daha Olası?" ekranları.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=8';
import * as m from './hangisi.js?v=3';

let calinan = '';
const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);

export function ciz(c, s) {
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'oy') return oyEkrani(c, s);
  if (s.faz === 'sonuc') return sonucEkrani(c, s);
  return bitisEkrani(c, s);
}

function ilerleme(s) {
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.tur + 1} / ${s.sorular.length}`),
    h('div', { class: 'cubuk' }, h('i', { style: { width: Math.round((100 * s.tur) / s.sorular.length) + '%' } })));
}

function soruKarti(soru, kucuk = false) {
  return soru.t === 'kim'
    ? h('div', { class: 'soru-karti giris-anim' + (kucuk ? ' kucuk' : '') }, soru.soru)
    : h('div', { class: 'soru-karti giris-anim' + (kucuk ? ' kucuk' : '') }, h('small', {}, 'Hangisi?'), `${soru.a}  ya da  ${soru.b}`);
}

function ayarEkrani(c, s) {
  const cip = (aktif, yazi, onclick) => h('button', { type: 'button', class: 'cip' + (aktif ? ' aktif' : ''), onclick }, yazi);
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ul', { class: 'kurallar' },
        h('li', {}, h('b', {}, 'Kim daha olası: '), '"Kim ilk zombi olur?" Masadan birini seç, kendini bile.'),
        h('li', {}, h('b', {}, 'Ya da: '), 'iki seçenekten birini seç.'),
        h('li', {}, 'Oylar herkes seçince açılır. Sonunda herkesin unvanları çıkar!'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Soru türü'),
      h('div', { class: 'cipler' }, m.MODLAR.map(([id, yazi]) => cip(s.ayar.mod === id, yazi, () => c.hamle((s2) => m.ayarla(s2, { mod: id }))))),
      h('h3', {}, 'Soru sayısı'),
      h('div', { class: 'cipler' }, m.TUR_SECENEKLER.map((n) => cip(s.ayar.turSayisi === n, String(n), () => c.hamle((s2) => m.ayarla(s2, { turSayisi: n }))))),
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

function oyEkrani(c, s) {
  const soru = s.sorular[s.tur];
  const oyum = s.oylar[c.ben.id];
  const izleyici = !s.katilimcilar.includes(c.ben.id);
  const mevcutlar = c.oyuncular.map((o) => o.id);
  const ver = (v) => { c.ses.tik(); c.hamle((s2) => m.oyVer(s2, c.ben.id, v, mevcutlar)); };
  const eksik = s.katilimcilar.some((k) => s.oylar[k] === undefined);

  let secimler;
  if (izleyici) secimler = h('p', { class: 'ipucu ortali' }, 'Bu oyunda izliyorsun.');
  else if (soru.t === 'kim') {
    secimler = h('div', { class: 'kisi-izgara' }, s.katilimcilar.map((id) => h('button', {
      type: 'button', class: 'kisi-dugme' + (oyum === id ? ' secili' : ''), onclick: () => ver(id),
    }, avatar(c.kisi(id)), h('span', {}, ad(c, id)))));
  } else {
    secimler = h('div', { class: 'yada' },
      h('button', { type: 'button', class: 'yada-dugme a' + (oyum === 0 ? ' secili' : ''), onclick: () => ver(0) }, soru.a),
      h('span', { class: 'yada-veya' }, 'ya da'),
      h('button', { type: 'button', class: 'yada-dugme b' + (oyum === 1 ? ' secili' : ''), onclick: () => ver(1) }, soru.b));
  }

  return h('div', { class: 'sayfa' },
    ilerleme(s),
    soruKarti(soru),
    secimler,
    h('div', { class: 'bekleme' }, s.katilimcilar.map((id) => h('div', { class: 'bekleyen' + (s.oylar[id] !== undefined ? ' tamam' : '') },
      avatar(c.kisi(id), { kucuk: true }), s.oylar[id] !== undefined ? '✓' : '…'))),
    oyum !== undefined && eksik
      ? h('div', { class: 'alt-not' }, 'Oyunu değiştirebilirsin. ', h('button', {
        type: 'button', class: 'bag',
        onclick: async () => { if (await onayla('Oy vermeyenleri beklemeden açalım mı?', { evet: 'Aç' })) c.hamle((s2) => m.ac(s2)); },
      }, 'Beklemeden aç'))
      : null,
  );
}

function cubukSatiri(etiket, adet, toplam, oyVerenler, c, vurgu) {
  const yuzde = toplam ? Math.round((100 * adet) / toplam) : 0;
  return h('div', { class: 'oy-satir' + (vurgu ? ' vurgu' : '') },
    h('div', { class: 'oy-ust' }, etiket, h('div', { class: 'esnek' }), h('b', {}, `${adet} oy`)),
    h('div', { class: 'oy-cubuk' }, h('i', { style: { width: yuzde + '%' } })),
    h('div', { class: 'tahminciler' }, oyVerenler.map((id) => avatar(c.kisi(id), { kucuk: true }))),
  );
}

function sonucEkrani(c, s) {
  const g = s.gecmis[s.gecmis.length - 1];
  const n = m.sayim(g.oylar);
  const toplam = Object.keys(g.oylar).length;
  const en = Math.max(0, ...Object.values(n));
  const anahtar = 'hg-' + s.tur + '-' + s.sorular.length;
  if (calinan !== anahtar) { calinan = anahtar; c.ses.bildirim(); }

  let baslik, govde;
  if (g.soru.t === 'kim') {
    const liderler = Object.keys(n).filter((id) => n[id] === en);
    baslik = en === 0 ? 'Kimse oy vermedi' : liderler.includes(c.ben.id)
      ? (liderler.length > 1 ? 'Berabere… ama sen de varsın 😏' : 'Masanın kararı: SEN! 👑')
      : `Masanın kararı: ${liderler.map((id) => ad(c, id)).join(' & ')} 👑`;
    const sirali = [...s.katilimcilar].sort((a, b) => (n[b] || 0) - (n[a] || 0));
    govde = sirali.map((id) => cubukSatiri(
      h('span', { class: 'satir-ad' }, avatar(c.kisi(id), { kucuk: true }), ad(c, id)),
      n[id] || 0, toplam, Object.keys(g.oylar).filter((k) => g.oylar[k] === id), c, n[id] === en && en > 0));
  } else {
    const a = n[0] || 0, b = n[1] || 0;
    const benim = g.oylar[c.ben.id];
    if (a === b) baslik = 'Masa ikiye bölündü! ⚖️';
    else if (benim === undefined) baslik = `Çoğunluk: ${a > b ? g.soru.a : g.soru.b}`;
    else baslik = (benim === 0) === (a > b) ? 'Çoğunluktasın 🙌' : 'Azınlıktasın 😏';
    govde = [0, 1].map((i) => cubukSatiri(h('span', { class: 'satir-ad' }, i === 0 ? g.soru.a : g.soru.b),
      n[i] || 0, toplam, Object.keys(g.oylar).filter((k) => g.oylar[k] === i), c, (n[i] || 0) === en && a !== b));
  }

  const sonMu = s.tur + 1 >= s.sorular.length;
  return h('div', { class: 'sayfa' },
    ilerleme(s),
    soruKarti(g.soru, true),
    h('div', { class: 'sonuc-baslik giris-anim' }, baslik),
    h('div', { class: 'kutu' }, govde),
    dugme(sonMu ? 'Unvanları gör 🏁' : 'Sonraki soru →', () => c.hamle((s2) => m.sonraki(s2)), 'birincil genis'),
  );
}

function bitisEkrani(c, s) {
  const anahtar = 'hg-bitti-' + s.gecmis.length + s.katilimcilar.join();
  if (calinan !== anahtar) { calinan = anahtar; c.ses.kazandi(); }
  const { unvan, azinlik } = m.ozet(s);
  const yadaVar = s.gecmis.some((g) => g.soru.t === 'yada');
  const enAzinlik = Math.max(0, ...Object.values(azinlik));
  const siraDisi = s.katilimcilar.filter((id) => azinlik[id] === enAzinlik && enAzinlik > 0);
  const sirali = [...s.katilimcilar].sort((a, b) => unvan[b].length - unvan[a].length);

  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'ortali' }, h('div', { class: 'kupa kz-zipla' }, '👑'), h('h1', {}, 'Unvanlar')),
    sirali.map((id) => h('div', { class: 'kutu unvan-kart' },
      h('div', { class: 'satir ortala-sol' }, avatar(c.kisi(id)), h('h2', { class: 'sifir esnek' }, ad(c, id)),
        h('b', { class: 'vurgu-yazi' }, unvan[id].length ? `${unvan[id].length} unvan` : '')),
      unvan[id].length
        ? h('ul', { class: 'unvan-liste' }, unvan[id].map((u) => h('li', {}, u)))
        : h('p', { class: 'ipucu' }, 'Masa seni hiçbir şeyle suçlamadı. Şimdilik 😇'),
    )),
    yadaVar && siraDisi.length
      ? h('div', { class: 'kutu ortali' }, h('p', { class: 'ipucu' }, '🦄 En sıra dışı'),
        h('h2', {}, siraDisi.map((id) => ad(c, id)).join(', ')),
        h('p', { class: 'ipucu' }, `"Ya da" sorularında ${enAzinlik} kez azınlıkta ${!siraDisi.includes(c.ben.id) ? 'kaldı' : siraDisi.length > 1 ? 'kaldınız' : 'kaldın'}.`))
      : null,
    dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => { d.oyunDurumu = m.yeniOyun(s2.ayar); }), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
