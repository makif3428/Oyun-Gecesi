// "Beni Ne Kadar Tanıyorsun?" ekranları.
// c (bağlam): { ben, oyuncular, cevrimici, kisi(id), hamle(fn), lobiyeDon(), ses }

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import { bulunma } from '../yardim.js';
import * as m from './tanis.js?v=6';
import { SORU, KATEGORILER } from './tanis-sorular.js?v=6';

const HARF = ['A', 'B', 'C', 'D'];
let calinanSes = ''; // aynı sonucu iki kez çalmamak için

export function ciz(c, s) {
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'cevap') return cevapEkrani(c, s);
  if (s.faz === 'sonuc') return sonucEkrani(c, s);
  return bitisEkrani(c, s);
}

function kisiAdi(c, id) {
  return id === c.ben.id ? 'Sen' : c.kisi(id).ad;
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const secenek = (aktif, yazi, onclick) =>
    h('button', { type: 'button', class: 'cip' + (aktif ? ' aktif' : ''), onclick }, yazi);

  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik', style: { '--vurgu': m.BILGI.renk } },
      h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)),
      h('h1', {}, m.BILGI.ad),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Her soruda sırayla biri ', h('b', {}, 'kendini'), ' anlatır.'),
        h('li', {}, 'Diğerleri onun hangi şıkkı seçtiğini tahmin eder.'),
        h('li', {}, 'Doğru tahmin +1 puan. Sonunda uyum yüzdeniz çıkar.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Soru türü'),
      h('div', { class: 'cipler' },
        KATEGORILER.map((k) => secenek(s.ayar.kategori === k.id, `${k.simge} ${k.ad}`,
          () => c.hamle((s2) => m.ayarla(s2, { kategori: k.id })))),
      ),
      h('p', { class: 'ipucu' }, 'Karışık: genel ve eğlenceli sorular. Sevgili soruları yalnız "Sevgililer" seçilince gelir.'),
      h('h3', {}, 'Kişi başı soru'),
      h('div', { class: 'cipler' },
        m.KISI_BASI_SECENEKLER.map((n) => secenek(s.ayar.kisiBasi === n, String(n),
          () => c.hamle((s2) => m.ayarla(s2, { kisiBasi: n })))),
      ),
      h('p', { class: 'ipucu' },
        `${c.oyuncular.length} kişi × ${s.ayar.kisiBasi} = ${c.oyuncular.length * s.ayar.kisiBasi} soru`),
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    c.donusDugmesi(),
  );
}

// ---------------------------------------------------------------- cevap
function ilerleme(s) {
  const yuzde = Math.round((100 * s.tur) / s.sorular.length);
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.tur + 1} / ${s.sorular.length}`),
    h('div', { class: 'cubuk' }, h('i', { style: { width: yuzde + '%' } })),
  );
}

function cevapEkrani(c, s) {
  const hid = m.hedef(s);
  const hk = c.kisi(hid);
  const benHedef = hid === c.ben.id;
  const izleyici = !s.katilimcilar.includes(c.ben.id);
  const soru = SORU[s.sorular[s.tur]];
  const secimim = s.cevaplar[c.ben.id];
  const mevcutlar = c.oyuncular.map((o) => o.id);

  const sec = (i) => {
    c.ses.tik();
    c.hamle((s2) => m.cevapVer(s2, c.ben.id, i, mevcutlar));
  };

  const bekleyenVar = s.katilimcilar.some((k) => s.cevaplar[k] === undefined);

  return h('div', { class: 'sayfa' },
    ilerleme(s),
    h('div', { class: 'hedef-serit' + (benHedef ? ' ben' : ''), style: { '--renk': hk.renk } },
      avatar(hk),
      h('div', {},
        h('b', {}, benHedef ? 'Sıra sende!' : `Sıra ${bulunma(hk.ad)}`),
        h('small', {}, benHedef ? 'Kendin için dürüstçe cevapla.' : `Sence ${hk.ad} hangisini seçti?`),
      ),
    ),
    h('div', { class: 'soru-karti giris-anim', key: s.tur }, soru.s),
    izleyici
      ? h('p', { class: 'ipucu' }, 'Bu oyuna sonradan geldin, bu turu izliyorsun. Sonraki oyunda sen de varsın!')
      : h('div', { class: 'secenekler' },
        soru.c.map((yazi, i) => h('button', {
          type: 'button',
          class: 'secenek' + (secimim === i ? ' secili' : ''),
          onclick: () => sec(i),
        }, h('span', { class: 'harf' }, HARF[i]), h('span', {}, yazi))),
      ),
    h('div', { class: 'bekleme' },
      s.katilimcilar.map((id) => {
        const cevapladi = s.cevaplar[id] !== undefined;
        const odada = mevcutlar.includes(id);
        return h('div', { class: 'bekleyen' + (cevapladi ? ' tamam' : '') + (odada ? '' : ' cikti') },
          avatar(c.kisi(id), { kucuk: true }),
          h('span', {}, cevapladi ? '✓' : odada ? '…' : 'çıktı'));
      }),
    ),
    secimim !== undefined && bekleyenVar
      ? h('div', { class: 'alt-not' },
        'Seçimini değiştirebilirsin. ',
        h('button', {
          type: 'button', class: 'bag',
          onclick: async () => { if (await onayla('Cevap vermeyenleri beklemeden açalım mı?', { evet: 'Aç' })) c.hamle((s2) => m.ortayaKoy(s2)); },
        }, 'Beklemeden aç'))
      : null,
  );
}

// ---------------------------------------------------------------- sonuc
function sonucEkrani(c, s) {
  const g = s.gecmis[s.gecmis.length - 1];
  const soru = SORU[g.soru];
  const hc = g.cevaplar[g.hedef];
  const benHedef = g.hedef === c.ben.id;
  const benimTahmin = g.cevaplar[c.ben.id];
  const bildim = g.dogrular.includes(c.ben.id);

  // Ses ve titreşim: her sonuç için bir kez
  const anahtar = 'sonuc-' + s.tur + '-' + s.sorular.length;
  if (calinanSes !== anahtar) {
    calinanSes = anahtar;
    if (!benHedef && benimTahmin !== undefined && hc !== undefined) (bildim ? c.ses.dogru() : c.ses.yanlis());
    else c.ses.bildirim();
  }

  let baslik;
  if (hc === undefined) baslik = benHedef ? 'Cevap vermedin, bu soru puansız.' : `${c.kisi(g.hedef).ad} cevap vermedi, bu soru puansız.`;
  else if (benHedef) baslik = g.dogrular.length === 1 ? `${c.kisi(g.dogrular[0]).ad} seni bildi! 🎉` : g.dogrular.length ? `${g.dogrular.length} kişi seni bildi! 🎉` : 'Kimse bilemedi 😏';
  else if (benimTahmin === undefined) baslik = 'Bu soruya cevap vermedin.';
  else baslik = bildim ? 'Bildin! +1 🎉' : 'Bilemedin 😅';

  const isimler = (i) => s.katilimcilar
    .filter((id) => id !== g.hedef && g.cevaplar[id] === i)
    .map((id) => avatar(c.kisi(id), { kucuk: true }));

  const sonMu = s.tur + 1 >= s.sorular.length;

  return h('div', { class: 'sayfa' },
    ilerleme(s),
    h('div', { class: 'sonuc-baslik giris-anim' + (bildim ? ' iyi' : '') }, baslik),
    h('div', { class: 'soru-karti kucuk' },
      h('small', {}, benHedef ? 'Senin için:' : `${c.kisi(g.hedef).ad} için:`), ' ', soru.s),
    h('div', { class: 'secenekler' },
      soru.c.map((yazi, i) => h('div', {
        class: 'secenek sabit' + (i === hc ? ' dogru' : '') + (i === benimTahmin && i !== hc && !benHedef ? ' yanlis' : ''),
      },
      h('span', { class: 'harf' }, HARF[i]),
      h('span', { class: 'esnek' }, yazi),
      i === hc ? h('span', { class: 'etiket-hedef' }, avatar(c.kisi(g.hedef), { kucuk: true }), 'cevabı') : null,
      h('span', { class: 'tahminciler' }, isimler(i)),
      )),
    ),
    puanTablosu(c, s),
    dugme(sonMu ? 'Sonuçları gör 🏁' : 'Sonraki soru →', () => c.hamle((s2) => m.sonraki(s2)), 'birincil genis'),
  );
}

function puanTablosu(c, s) {
  const sirali = [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]);
  return h('div', { class: 'puanlar' },
    sirali.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, kisiAdi(c, id)),
      h('b', {}, s.puan[id]),
    )),
  );
}

// ---------------------------------------------------------------- bitti
function uyumYorumu(y) {
  if (y >= 85) return 'Ruh ikizisiniz! ✨';
  if (y >= 60) return 'Birbirinizi gayet iyi tanıyorsunuz 💞';
  if (y >= 35) return 'Fena değil, ama daha çok sohbet lazım ☕';
  return 'Hiç tanışıyor musunuz? 😅';
}

function bitisEkrani(c, s) {
  const ist = m.istatistik(s);
  const anahtar = 'bitti-' + s.sorular.length + '-' + s.gecmis.length + '-' + s.katilimcilar.join();
  if (calinanSes !== anahtar) { calinanSes = anahtar; c.ses.kazandi(); }

  const ikiKisi = s.katilimcilar.length === 2;
  const enIyi = Math.max(...s.katilimcilar.map((id) => s.puan[id]));
  const enIyiler = s.katilimcilar.filter((id) => s.puan[id] === enIyi);

  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'uyum' },
      ikiKisi ? kazananlar(c, s.katilimcilar) : null,
      h('div', { class: 'uyum-halka', style: { '--yuzde': ist.uyum } }, h('b', {}, '%' + ist.uyum)),
      h('h2', {}, 'Uyum'),
      h('p', {}, uyumYorumu(ist.uyum)),
    ),
    !ikiKisi && enIyi > 0
      ? h('div', { class: 'kutu ortali' },
        h('div', { class: 'kupa' }, '🏆'),
        kazananlar(c, enIyiler),
        h('p', {}, enIyiler.length > 1 ? 'En iyi tanıyanlar' : 'En iyi tanıyan'),
        h('h2', {}, enIyiler.map((id) => kisiAdi(c, id)).join(', ')),
      )
      : null,
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kim kimi ne kadar tanıyor?'),
      ist.ciftler.map((p) => h('div', { class: 'cift' },
        avatar(c.kisi(p.tahminci), { kucuk: true }),
        h('span', { class: 'ok' }, '→'),
        avatar(c.kisi(p.hedef), { kucuk: true }),
        h('span', { class: 'esnek' }, `${kisiAdi(c, p.tahminci)}, ${p.hedef === c.ben.id ? 'senin' : c.kisi(p.hedef).ad} hakkında`),
        h('b', {}, `${p.dogru}/${p.toplam}`),
      )),
    ),
    puanTablosu(c, s),
    c.kurucu === c.ben.id
      ? dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => {
        if (d.kurucu !== c.ben.id) return false;
        d.oyunDurumu = m.yeniOyun(s2.ayar);
      }), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    c.donusDugmesi(),
  ));
}
