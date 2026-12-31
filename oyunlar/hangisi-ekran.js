// "Hangisi Daha Olası?" ekranları.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './hangisi.js?v=4';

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
    c.donusDugmesi(),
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
    dugme(sonMu ? (s.ayar.mod === 'yada' ? 'Sonuçları gör 🏁' : 'Unvanları gör 🏁') : 'Sonraki soru →', () => c.hamle((s2) => m.sonraki(s2)), 'birincil genis'),
  );
}

// "Ya da" modunda kimse kimseyi seçmez, unvan çıkmaz: bitiş, oyların ne kadar tuttuğunu anlatır.
// Oy vermeden açılan sorular olabilir; ikililer yalnız ikisinin de oy verdiği sorularda karşılaştırılır.
function yadaIkilileri(s) {
  const liste = [];
  s.katilimcilar.forEach((a, i) => s.katilimcilar.slice(i + 1).forEach((b) => {
    const ortak = s.gecmis.filter((g) => g.oylar[a] !== undefined && g.oylar[b] !== undefined);
    liste.push({ ikili: [a, b], ortak: ortak.length, ayni: ortak.filter((g) => g.oylar[a] === g.oylar[b]).length });
  }));
  return liste;
}

function yadaBitisi(c, s) {
  const ikililer = yadaIkilileri(s);
  return s.katilimcilar.length === 2 ? yadaIkiKisi(c, s, ikililer[0]) : yadaMasa(c, s, ikililer);
}

function yadaIkiKisi(c, s, { ortak, ayni }) {
  const yuzde = ortak ? Math.round((100 * ayni) / ortak) : 0;
  const yorum = !ortak ? 'İkinizin de oy verdiği soru olmadı.'
    : yuzde === 100 ? 'Her soruda aynı fikirdeydiniz! 💞'
      : yuzde >= 70 ? 'Çoğu soruda aynı fikirdeydiniz 😄'
        : yuzde >= 40 ? 'Bazen aynı, bazen ayrı telden 🎭'
          : yuzde > 0 ? 'Zevkleriniz pek tutmuyor 😅' : 'Hiçbir soruda anlaşamadınız 🙃';
  const ayrilan = s.gecmis.filter((g) => Object.keys(g.oylar).length === 2 && g.oylar[s.katilimcilar[0]] !== g.oylar[s.katilimcilar[1]]);
  const eksik = s.gecmis.length - ortak;
  return [
    h('div', { class: 'uyum' },
      kazananlar(c, s.katilimcilar),
      h('div', { class: 'uyum-halka', style: { '--yuzde': yuzde } }, h('b', {}, `${ayni}/${ortak}`)),
      h('h2', {}, 'Aynı seçim'), h('p', {}, yorum),
      ortak && eksik ? h('small', { class: 'ipucu' }, `Eksik oylu ${eksik} soru sayılmadı.`) : null),
    ayrilan.length
      ? h('div', { class: 'kutu' }, h('h3', {}, 'Ayrıldığınız sorular'),
        ayrilan.map((g) => h('div', { class: 'gecmis-satir' },
          s.katilimcilar.map((id) => h('div', {}, h('small', {}, ad(c, id)), h('span', { class: 'cevap-etiket' }, g.oylar[id] === 0 ? g.soru.a : g.soru.b))))))
      : null,
  ];
}

function yadaMasa(c, s, ikililer) {
  const GOSTER = 3; // beraberlikte en çok bu kadarı yazılır, kalanı sayıyla söylenir
  const enAyni = Math.max(...ikililer.map((x) => x.ayni));
  const uyumlular = ikililer.filter((x) => x.ayni === enAyni);
  const hepsiEsit = uyumlular.length === ikililer.length;

  const { azinlik } = m.ozet(s);
  const enAzinlik = Math.max(...Object.values(azinlik));
  const azinlikEsit = s.katilimcilar.every((id) => azinlik[id] === enAzinlik);

  // Oy farkı oranı en küçük olan sorular masayı en çok bölmüştür; 0 = tam ikiye bölünme.
  const bolunenler = s.gecmis.map((g) => {
    const n = m.sayim(g.oylar);
    const a = n[0] || 0, b = n[1] || 0;
    return { soru: g.soru, a, b, fark: Math.abs(a - b) / (a + b) };
  }).filter((x) => x.a && x.b);
  const enAzFark = Math.min(...bolunenler.map((x) => x.fark));
  const enBolen = bolunenler.filter((x) => x.fark === enAzFark);

  return [
    h('div', { class: 'ortali' }, h('div', { class: 'kupa kz-zipla' }, '⚖️'), h('h1', {}, 'Masanın özeti')),
    enAyni > 0
      ? h('div', { class: 'kutu ortali' }, h('p', { class: 'ipucu' }, '💞 En çok aynı şıkkı seçenler'),
        hepsiEsit
          ? h('h2', {}, 'Bütün ikililer eşit')
          : [
            uyumlular.slice(0, GOSTER).map(({ ikili }) => h('h2', {}, ikili.map((id) => ad(c, id)).join(' & '))),
            uyumlular.length > GOSTER ? h('p', { class: 'ipucu' }, `ve ${uyumlular.length - GOSTER} ikili daha`) : null,
          ],
        h('p', { class: 'ipucu' }, `${s.gecmis.length} soruda ${enAyni} kez aynı seçim`))
      : null,
    enAzinlik === 0 || azinlikEsit
      ? h('div', { class: 'kutu ortali' }, h('p', { class: 'ipucu' }, '🦄 En sıra dışı'),
        h('h2', {}, enAzinlik === 0 ? 'Kimse azınlıkta kalmadı' : 'Herkes eşit'),
        enAzinlik ? h('p', { class: 'ipucu' }, `Herkes ${enAzinlik} kez azınlıkta kaldı.`) : null)
      : azinlikKarti(c, s, azinlik),
    h('div', { class: 'kutu' }, h('h3', {}, '⚡ Masayı en çok bölen'),
      enBolen.length
        ? enBolen.slice(0, GOSTER).map(({ soru, a, b }) => h('div', { class: 'gecmis-satir' },
          h('span', { class: 'cevap-etiket' }, `${soru.a} · ${a} oy`),
          h('span', { class: 'cevap-etiket' }, `${soru.b} · ${b} oy`)))
        : h('p', { class: 'ipucu' }, 'Hiçbir soru masayı bölemedi.'),
      enBolen.length > GOSTER ? h('p', { class: 'ipucu' }, `${enBolen.length - GOSTER} soru daha masayı aynı oranda böldü.`) : null),
  ];
}

// "Ya da" sorularında en çok azınlıkta kalan(lar)
function azinlikKarti(c, s, azinlik) {
  const enAzinlik = Math.max(0, ...Object.values(azinlik));
  const siraDisi = s.katilimcilar.filter((id) => azinlik[id] === enAzinlik && enAzinlik > 0);
  if (!siraDisi.length) return null;
  return h('div', { class: 'kutu ortali' }, h('p', { class: 'ipucu' }, '🦄 En sıra dışı'),
    h('h2', {}, siraDisi.map((id) => ad(c, id)).join(', ')),
    h('p', { class: 'ipucu' }, `"Ya da" sorularında ${enAzinlik} kez azınlıkta ${!siraDisi.includes(c.ben.id) ? 'kaldı' : siraDisi.length > 1 ? 'kaldınız' : 'kaldın'}.`));
}

function bitisEkrani(c, s) {
  const anahtar = 'hg-bitti-' + s.gecmis.length + s.katilimcilar.join();
  if (calinan !== anahtar) { calinan = anahtar; c.ses.kazandi(); }
  const altDugmeler = [
    c.kurucu === c.ben.id
      ? dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => {
        if (d.kurucu !== c.ben.id) return false;
        d.oyunDurumu = m.yeniOyun(s2.ayar);
      }), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    c.donusDugmesi(),
  ];
  if (s.ayar.mod === 'yada') return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' }, yadaBitisi(c, s), altDugmeler));

  const { unvan, azinlik } = m.ozet(s);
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
    azinlikKarti(c, s, azinlik),
    altDugmeler,
  ));
}
