// "Aynı Kafa" ekranları.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './aynikafa.js?v=4';

let taslak = { tur: -1, metin: '' };
let secili = null; // birleştirme için seçilen grubun oyuncu kimlikleri (birleşik yazı)
let calinan = '';

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);

export function ciz(c, s) {
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'yaz') return yazEkrani(c, s);
  if (s.faz === 'sonuc') return sonucEkrani(c, s);
  return bitisEkrani(c, s);
}

function ilerleme(s) {
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.tur + 1} / ${s.sorular.length}`),
    h('div', { class: 'cubuk' }, h('i', { style: { width: Math.round((100 * s.tur) / s.sorular.length) + '%' } })));
}

function ayarEkrani(c, s) {
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Ekrana bir soru gelir, ör. ', h('b', {}, '"Bir meyve söyle"'), '.'),
        h('li', {}, 'Herkes kimseye göstermeden bir cevap yazar.'),
        h('li', {}, 'Aynı cevabı yazanlar puan alır. Amaç: aynı kafada olmak!'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Soru sayısı'),
      h('div', { class: 'cipler' }, m.TUR_SECENEKLER.map((n) => h('button', {
        type: 'button', class: 'cip' + (s.ayar.turSayisi === n ? ' aktif' : ''),
        onclick: () => c.hamle((s2) => m.ayarla(s2, { turSayisi: n })),
      }, String(n)))),
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    c.donusDugmesi(),
  );
}

function yazEkrani(c, s) {
  if (taslak.tur !== s.tur) taslak = { tur: s.tur, metin: '' };
  const benim = s.cevaplar[c.ben.id];
  const izleyici = !s.katilimcilar.includes(c.ben.id);
  const mevcutlar = c.oyuncular.map((o) => o.id);
  const gonder = () => {
    const metin = (taslak.metin || '').trim();
    if (!metin) return;
    c.ses.tik();
    document.activeElement?.blur();
    c.hamle((s2) => m.cevapVer(s2, c.ben.id, metin, mevcutlar));
  };
  const eksik = s.katilimcilar.some((k) => s.cevaplar[k] === undefined);

  return h('div', { class: 'sayfa' },
    ilerleme(s),
    h('div', { class: 'soru-karti giris-anim' }, s.sorular[s.tur]),
    izleyici
      ? h('p', { class: 'ipucu ortali' }, 'Bu oyunda izliyorsun, sonraki oyunda sen de varsın!')
      : h('form', { class: 'satir', onsubmit: (e) => { e.preventDefault(); gonder(); } },
        h('input', {
          id: 'ak-girdi', class: 'girdi', type: 'text', maxlength: '30', autocomplete: 'off',
          placeholder: benim ? 'Cevabını değiştir…' : 'Cevabını yaz…', value: taslak.metin,
          oninput: (e) => { taslak.metin = e.target.value; },
        }),
        h('button', { type: 'submit', class: 'dugme birincil' }, benim ? 'Değiştir' : 'Gönder'),
      ),
    benim ? h('p', { class: 'ortali' }, 'Cevabın: ', h('b', { class: 'vurgu-yazi' }, benim), ' 🤫') : null,
    h('div', { class: 'bekleme' }, s.katilimcilar.map((id) => h('div', { class: 'bekleyen' + (s.cevaplar[id] !== undefined ? ' tamam' : '') },
      avatar(c.kisi(id), { kucuk: true }), s.cevaplar[id] !== undefined ? '✓' : '…'))),
    benim && eksik
      ? h('div', { class: 'alt-not' }, h('button', {
        type: 'button', class: 'bag',
        onclick: async () => { if (await onayla('Yazmayanları beklemeden açalım mı?', { evet: 'Aç' })) c.hamle((s2) => m.ac(s2)); },
      }, 'Beklemeden aç'))
      : null,
  );
}

function sonucEkrani(c, s) {
  const g = s.gecmis[s.gecmis.length - 1];
  const benimGrup = g.gruplar.find((gr) => gr.includes(c.ben.id));
  const eslestim = benimGrup && benimGrup.length > 1;
  const anahtar = 'ak-' + s.tur + '-' + s.sorular.length;
  if (calinan !== anahtar) {
    calinan = anahtar;
    secili = null;
    if (benimGrup) (eslestim ? c.ses.dogru() : c.ses.yanlis());
  }

  let baslik;
  if (!benimGrup) baslik = 'Sonuçlar';
  else if (eslestim && benimGrup.length === s.katilimcilar.length) baslik = 'Hepiniz aynı kafa! 🧠✨';
  else if (eslestim) baslik = `Aynı kafa! +${benimGrup.length - 1} 🧠`;
  else baslik = 'Kimseyle eşleşmedin 😅';

  // Seçilen grup bu arada başka biri tarafından birleştirildiyse seçim düşer.
  const seciliGrup = g.gruplar.find((gr) => gr.join() === secili);
  if (!seciliGrup) secili = null;

  const grupSec = async (grup) => {
    if (!seciliGrup) { secili = grup.join(); c.yenidenCiz(); return; }
    if (seciliGrup === grup) { secili = null; c.yenidenCiz(); return; }
    secili = null;
    c.yenidenCiz();
    const yazi = (gr) => `"${g.cevaplar[gr[0]]}"`;
    if (await onayla(`${yazi(seciliGrup)} ile ${yazi(grup)} aynı cevap sayılsın mı?`, { evet: 'Birleştir' })) c.hamle((s2) => m.birlestir(s2, seciliGrup, grup));
  };

  const sonMu = s.tur + 1 >= s.sorular.length;
  return h('div', { class: 'sayfa' },
    ilerleme(s),
    h('div', { class: 'sonuc-baslik giris-anim' + (eslestim ? ' iyi' : '') }, baslik),
    h('div', { class: 'soru-karti kucuk' }, g.soru),
    h('div', { class: 'gruplar' }, g.gruplar.map((grup) => h('button', {
      type: 'button',
      class: 'grup' + (grup.length > 1 ? ' eslesme' : '') + (secili === grup.join() ? ' secili' : ''),
      onclick: () => grupSec(grup),
    },
    h('span', { class: 'grup-cevap' }, g.cevaplar[grup[0]]),
    h('span', { class: 'tahminciler' }, grup.map((id) => avatar(c.kisi(id), { kucuk: true }))),
    grup.length > 1 ? h('b', { class: 'grup-puan' }, `+${grup.length - 1}`) : null,
    ))),
    h('p', { class: 'ipucu ortali' }, secili !== null ? 'Şimdi birleştirmek istediğin diğer cevaba dokun.' : 'Aynı şeyi farklı yazdıysanız iki cevaba sırayla dokunup birleştirin.'),
    g.once ? h('div', { class: 'alt-not' }, h('button', {
      type: 'button', class: 'bag', onclick: () => c.hamle((s2) => m.geriAl(s2, g.gruplar)),
    }, 'Geri al (son birleştirme)')) : null,
    h('div', { class: 'puanlar' }, [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]).map((id) =>
      h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') }, avatar(c.kisi(id), { kucuk: true }),
        h('span', { class: 'esnek' }, ad(c, id)), h('b', {}, s.puan[id])))),
    dugme(sonMu ? 'Sonuçları gör 🏁' : 'Sonraki soru →', () => c.hamle((s2) => m.sonraki(s2)), 'birincil genis'),
  );
}

function bitisEkrani(c, s) {
  const anahtar = 'ak-bitti-' + s.gecmis.length + s.katilimcilar.join();
  if (calinan !== anahtar) { calinan = anahtar; c.ses.kazandi(); }
  const ikili = m.ikililer(s);
  const ikiKisi = s.katilimcilar.length === 2;
  const toplam = s.gecmis.length;
  let ust;
  if (ikiKisi) {
    const n = ikili[0]?.n || 0;
    const yuzde = toplam ? Math.round((100 * n) / toplam) : 0;
    const yorum = yuzde >= 70 ? 'Tek beyin iki beden! 🧠💞' : yuzde >= 40 ? 'Gayet aynı kafadasınız 😄' : yuzde >= 20 ? 'Ara sıra aynı frekans 📻' : 'Farklı gezegenlerden gibisiniz 🪐';
    ust = h('div', { class: 'uyum' },
      kazananlar(c, s.katilimcilar),
      h('div', { class: 'uyum-halka', style: { '--yuzde': yuzde } }, h('b', {}, `${n}/${toplam}`)),
      h('h2', {}, 'Aynı cevap'), h('p', {}, yorum));
  } else {
    const en = Math.max(...s.katilimcilar.map((id) => s.puan[id]));
    const enIyiler = s.katilimcilar.filter((id) => s.puan[id] === en);
    ust = h('div', { class: 'ortali' },
      h('div', { class: 'kupa' }, '🏆'),
      kazananlar(c, enIyiler),
      h('p', { class: 'ipucu' }, 'En aynı kafa'),
      h('h1', {}, enIyiler.map((id) => ad(c, id)).join(', ')),
      ikili[0] ? h('p', {}, `En uyumlu ikili: ${ad(c, ikili[0].ikili[0])} & ${ad(c, ikili[0].ikili[1])} (${ikili[0].n} kez) 💞`) : null);
  }
  // Eşit puan eşit sıra: 1, 1, 3…
  const siraNo = (id) => 1 + s.katilimcilar.filter((o) => s.puan[o] > s.puan[id]).length;
  const sirali = [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]);
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    ust,
    ikiKisi ? null : h('div', { class: 'puanlar' }, sirali.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, ['🥇', '🥈', '🥉'][siraNo(id) - 1] || `${siraNo(id)}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)),
      h('b', {}, s.puan[id])))),
    h('div', { class: 'kutu' }, h('h3', {}, 'Neler yazdınız?'),
      s.gecmis.map((g) => h('div', { class: 'gecmis-satir' },
        h('small', {}, g.soru),
        h('div', {}, g.gruplar.map((gr) => h('span', { class: 'cevap-etiket' + (gr.length > 1 ? ' eslesme' : '') },
          `${g.cevaplar[gr[0]]}${gr.length > 1 ? ' ×' + gr.length : ''}`)))))),
    c.kurucu === c.ben.id
      ? dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => {
        if (d.kurucu !== c.ben.id) return false;
        d.oyunDurumu = m.yeniOyun(s2.ayar);
      }), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    c.donusDugmesi(),
  ));
}
