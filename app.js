// Uygulamanın ana dosyası: giriş ekranı, oda, lobi ve oyun ekranları arasında geçiş.

import { h, toast, serit, avatar, dugme, onayla } from './ui.js?v=3';
import { depo } from './yardim.js';
import * as ag from './ag.js?v=3';
import { OYUNLAR, oyunBul } from './oyunlar.js?v=25';
import { ses } from './ses.js';
import { ikon, logoIsareti, kodTaslari } from './ikon.js?v=8';

const RENKLER = ['#ec5a45', '#f3b53a', '#5b9cf0', '#efe6d2', '#e8853d', '#5fc0a8', '#e07a9a', '#a98fe0'];
const EN_COK_OYUNCU = 8;
const app = document.getElementById('app');

let testAdi = null;
try { testAdi = sessionStorage.getItem('og_test_ad'); } catch { /* yok say */ }
const ben = { id: kimlikAl(), ad: testAdi || depo.al('og_ad', '') };
let oda = null;               // { kod, durum, surum }
let cevrimici = new Set();
let mesgul = false;
let katildim = false;        // odaya kaydımız yazıldı mı
let sirali = Promise.resolve(); // hamleSirali kuyruğu
let davetKodu = (new URLSearchParams(location.search).get('oda') || '').toUpperCase().slice(0, 4);

function kimlikAl() {
  // Test için: aynı tarayıcıda ikinci bir oyuncu gibi davranmak üzere sekmeye özel kimlik.
  try { const test = sessionStorage.getItem('og_test_id'); if (test) return test; } catch { /* yok say */ }
  let id = depo.al('og_id');
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
    depo.koy('og_id', id);
  }
  return id;
}

// ------------------------------------------------------------------ çizim
function ciz() {
  const kaydirma = window.scrollY;
  const ayniEkran = app.dataset.ekran === ekranAnahtari();
  // Yazı yazarken ekran yenilenirse odak ve imleç kaybolmasın
  const odak = document.activeElement;
  const odakId = odak && odak.id && app.contains(odak) ? odak.id : null;
  const imlec = odakId && 'selectionStart' in odak ? [odak.selectionStart, odak.selectionEnd] : null;
  app.replaceChildren(oda ? odaEkrani() : girisEkrani());
  if (odakId) {
    const yeni = document.getElementById(odakId);
    if (yeni) { yeni.focus({ preventScroll: true }); if (imlec) { try { yeni.setSelectionRange(...imlec); } catch { /* yok say */ } } }
  }
  app.dataset.ekran = ekranAnahtari();
  if (ayniEkran) window.scrollTo(0, kaydirma); else window.scrollTo(0, 0);
}

function ekranAnahtari() {
  if (!oda) return 'giris';
  const d = oda.durum;
  const s = d.oyunDurumu;
  return [d.oyun || 'lobi', s?.faz, s?.tur].join(':');
}

async function mesgulIken(fn) {
  if (mesgul) return;
  mesgul = true;
  document.body.classList.add('mesgul');
  try { await fn(); } catch (e) { toast(e.message || 'Bir sorun oldu.'); } finally {
    mesgul = false;
    document.body.classList.remove('mesgul');
  }
}

// ------------------------------------------------------------------ giriş
function adKontrol() {
  ben.ad = (ben.ad || '').trim().slice(0, 14);
  if (!ben.ad) { toast('Önce adını yaz 🙂'); document.querySelector('#ad-girdi')?.focus(); return false; }
  if (!testAdi) depo.koy('og_ad', ben.ad);
  return true;
}

function girisEkrani() {
  const sonOda = depo.al('og_son');
  const kodGirdi = h('input', {
    class: 'girdi kod', type: 'text', maxlength: '4', placeholder: 'KOD', value: davetKodu,
    autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Oda kodu',
    oninput: (e) => { e.target.value = e.target.value.toLocaleUpperCase('tr-TR').replace(/İ/g, 'I').replace(/[^A-Z]/g, ''); davetKodu = e.target.value; },
    onkeydown: (e) => { if (e.key === 'Enter') katil(); },
  });

  const katil = () => {
    const kod = kodGirdi.value;
    if (!ag.kodGecerliMi(kod)) { toast('Oda kodu 4 harf olmalı.'); return; }
    odayaGir(kod);
  };

  return h('div', { class: 'sayfa giris giris-anim' },
    h('div', { class: 'logo' }, logoIsareti(), 'Oyun Gecesi'),
    h('p', { class: 'slogan' }, 'Telefonlar elde, oyun masada.'),
    h('div', { class: 'kutu' },
      h('label', { class: 'etiket', for: 'ad-girdi' }, 'Adın'),
      h('input', {
        id: 'ad-girdi', class: 'girdi', type: 'text', maxlength: '14', placeholder: 'Örn. Akif', value: ben.ad,
        autocomplete: 'nickname', oninput: (e) => { ben.ad = e.target.value; },
      }),
    ),
    davetKodu
      ? null
      : h('div', { class: 'kutu' },
        h('h2', {}, 'Yeni oda'),
        h('p', { class: 'ipucu' }, 'Odayı kur, çıkan kodu arkadaşlarına gönder.'),
        dugme('Oda kur', odaKur, 'birincil genis'),
      ),
    h('div', { class: 'kutu' + (davetKodu ? ' vurgulu' : '') },
      h('h2', {}, davetKodu ? 'Seni bir odaya çağırdılar!' : 'Odaya katıl'),
      h('div', { class: 'satir' }, kodGirdi, dugme('Katıl', katil, davetKodu ? 'birincil' : '')),
    ),
    sonOda && !davetKodu
      ? dugme(`↩ Son odana dön (${sonOda})`, () => odayaGir(sonOda), 'hayalet genis')
      : null,
    davetKodu ? dugme('Kendi odamı kurmak istiyorum', () => { davetKodu = ''; ciz(); }, 'hayalet genis') : null,
  );
}

function odaKur() {
  if (!adKontrol()) return;
  mesgulIken(async () => {
    const kod = await ag.odaKur({
      kurucu: ben.id,
      oyuncular: [{ id: ben.id, ad: ben.ad, renk: RENKLER[0] }],
      oyun: null,
      oyunDurumu: null,
    });
    await baglanVeKatil(kod);
  });
}

function odayaGir(kod) {
  if (!adKontrol()) return;
  mesgulIken(() => baglanVeKatil(kod));
}

async function baglanVeKatil(kod) {
  try {
    await ag.baglan(kod, ben, {
      degisim: (yeni) => { oda = yeni; kontrolEt(); ciz(); },
      cevrimici: (idler) => { cevrimici = new Set(idler); if (oda) ciz(); },
      baglanti: (durum) => {
        if (durum === 'SUBSCRIBED') serit('');
        else if (durum === 'CHANNEL_ERROR' || durum === 'TIMED_OUT') serit('Bağlantı koptu, yeniden bağlanılıyor…');
      },
    });
    await ag.guncelle((d) => {
      const kayit = d.oyuncular.find((o) => o.id === ben.id);
      if (kayit) {
        if (kayit.ad === ben.ad) return false;
        kayit.ad = ben.ad;
        return;
      }
      if (d.oyuncular.length >= EN_COK_OYUNCU) throw new Error('Oda dolu.');
      const kullanilan = new Set(d.oyuncular.map((o) => o.renk));
      const renk = RENKLER.find((r) => !kullanilan.has(r)) || RENKLER[d.oyuncular.length % RENKLER.length];
      d.oyuncular.push({ id: ben.id, ad: ben.ad, renk });
    });
    katildim = true;
    depo.koy('og_son', kod);
    davetKodu = '';
    history.replaceState(null, '', '?oda=' + kod);
  } catch (e) {
    katildim = false;
    await ag.ayril();
    oda = null;
    if (depo.al('og_son') === kod) depo.sil('og_son');
    ciz();
    throw e;
  }
}

// Odadan çıkarıldıysak ana ekrana dön.
let atildiUyarisi = false;
function kontrolEt() {
  if (!oda || !katildim) return;
  const icerde = oda.durum.oyuncular.some((o) => o.id === ben.id);
  if (!icerde && oda.surum > 0 && !atildiUyarisi) {
    atildiUyarisi = true;
    toast('Odadan çıkarıldın.');
    cik(false);
  }
}

async function cik(kendimSil = true) {
  const k = oda;
  katildim = false; // kendi çıkışımızı "atıldın" sanmayalım
  if (kendimSil && k) {
    try {
      await ag.guncelle((d) => {
        const once = d.oyuncular.length;
        d.oyuncular = d.oyuncular.filter((o) => o.id !== ben.id);
        if (d.oyuncular.length === once) return false;
        if (d.kurucu === ben.id && d.oyuncular[0]) d.kurucu = d.oyuncular[0].id;
      });
    } catch { /* yine de çık */ }
  }
  katildim = false;
  await ag.ayril();
  oda = null;
  atildiUyarisi = false;
  depo.sil('og_son');
  history.replaceState(null, '', location.pathname);
  serit('');
  ciz();
}

// ------------------------------------------------------------------ oda
function paylas() {
  const url = location.origin + location.pathname + '?oda=' + oda.kod;
  const metin = `Oyun Gecesi'ne gel! Oda kodu: ${oda.kod}`;
  if (navigator.share) {
    navigator.share({ title: 'Oyun Gecesi', text: metin, url }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => toast('Davet bağlantısı kopyalandı.'), () => toast(url));
  } else {
    toast(url);
  }
}

function ustCubuk() {
  return h('header', { class: 'ust' },
    h('button', { type: 'button', class: 'oda-kodu', onclick: paylas, title: 'Davet et' },
      h('small', {}, 'ODA'), h('b', {}, kodTaslari(oda.kod)), h('span', { class: 'paylas-simge' }, ikon('paylas'))),
    h('div', { class: 'esnek' }),
    oda.durum.oyun
      ? h('button', { type: 'button', class: 'simge-dugme', title: 'Oyunlara dön', 'aria-label': 'Oyunlara dön', onclick: lobiyeDon }, ikon('ev'))
      : null,
    h('button', {
      type: 'button', class: 'simge-dugme', title: 'Ses', 'aria-label': ses.acik ? 'Sesi kapat' : 'Sesi aç',
      onclick: () => { ses.degistir(); ciz(); },
    }, ikon(ses.acik ? 'sesAcik' : 'sesKapali')),
    h('button', {
      type: 'button', class: 'simge-dugme', title: 'Odadan çık', 'aria-label': 'Odadan çık',
      onclick: async () => { if (await onayla('Odadan çıkmak istediğine emin misin?', { evet: 'Çık' })) mesgulIken(() => cik()); },
    }, ikon('cikis')),
  );
}

function odaEkrani() {
  const d = oda.durum;
  const oyun = d.oyun ? oyunBul(d.oyun) : null;
  let icerik;
  if (oyun && d.oyunDurumu) {
    try {
      icerik = oyun.ekran.ciz(baglam(oyun), d.oyunDurumu);
    } catch (e) {
      console.error(e);
      icerik = h('div', { class: 'sayfa' }, h('p', {}, 'Bu ekran çizilemedi.'), dugme('Oyunlara dön', lobiyeDon, 'genis'));
    }
  } else {
    icerik = lobi();
  }
  return h('div', { class: 'oda', style: oyun ? { '--vurgu': oyun.renk } : null }, ustCubuk(), icerik);
}

function baglam(oyun) {
  const d = oda.durum;
  return {
    ben,
    oyuncular: d.oyuncular,
    kurucu: d.kurucu,
    cevrimici,
    ses,
    kisi: (id) => d.oyuncular.find((o) => o.id === id)
      || d.oyunDurumu?.kisiler?.[id]
      || { ad: '?', renk: '#777' },
    hamle: (fn) => mesgulIken(() => ag.guncelle((taslak) => {
      if (taslak.oyun !== oyun.id || !taslak.oyunDurumu) throw new Error('Oyun değişti.');
      return fn(taslak.oyunDurumu, taslak) === false ? false : undefined;
    })),
    lobiyeDon,
    yenidenCiz: ciz,
    toast,
    // Sıralı, engellemeyen hamle: hızlı art arda gelen hamleler (çizgiler, tahminler) kaybolmasın
    hamleSirali: (fn) => {
      sirali = sirali.then(() => ag.guncelle((taslak) => {
        if (taslak.oyun !== oyun.id || !taslak.oyunDurumu) return false;
        return fn(taslak.oyunDurumu, taslak) === false ? false : undefined;
      })).catch((e) => toast(e.message || 'Bir sorun oldu.'));
      return sirali;
    },
    yayinla: ag.yayinla,
    dinle: ag.dinle,
  };
}

async function lobiyeDon() {
  const s = oda?.durum?.oyunDurumu;
  const ortada = s && s.faz !== 'ayar' && s.faz !== 'bitti';
  if (ortada && !(await onayla('Oyun herkes için bitecek. Oyunlara dönelim mi?', { evet: 'Dönelim' }))) return;
  mesgulIken(() => ag.guncelle((d) => { d.oyun = null; d.oyunDurumu = null; }));
}

function lobi() {
  const d = oda.durum;
  const kurucuyum = d.kurucu === ben.id;

  const oyuncuSatiri = (o) => h('div', { class: 'oyuncu' },
    avatar(o, { cevrimici: cevrimici.has(o.id) }),
    h('span', { class: 'esnek' }, o.ad, o.id === ben.id ? h('em', {}, ' (sen)') : null),
    o.id === d.kurucu ? h('span', { class: 'rozet' }, 'kurucu') : null,
    kurucuyum && o.id !== ben.id
      ? h('button', {
        type: 'button', class: 'kucuk-x', title: 'Odadan çıkar',
        onclick: async () => {
          if (!(await onayla(`${o.ad} odadan çıkarılsın mı?`, { evet: 'Çıkar' }))) return;
          mesgulIken(() => ag.guncelle((t) => { t.oyuncular = t.oyuncular.filter((x) => x.id !== o.id); }));
        },
      }, '×')
      : null,
  );

  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'kutu' },
      h('h2', {}, `Masadakiler (${d.oyuncular.length})`),
      d.oyuncular.map(oyuncuSatiri),
      d.oyuncular.length < 2
        ? h('div', { class: 'davet' },
          h('p', {}, 'Arkadaşlarını çağır: kodu söyle ya da bağlantıyı gönder.'),
          h('div', { class: 'davet-kod' }, kodTaslari(oda.kod)),
          dugme('Davet gönder ↗', paylas, 'genis'))
        : null,
    ),
    h('h2', { class: 'bolum' }, 'Ne oynayalım?'),
    h('div', { class: 'oyun-kartlari' },
      OYUNLAR.map((o) => h('button', {
        type: 'button', class: 'oyun-karti', style: { '--vurgu': o.renk },
        onclick: () => mesgulIken(() => ag.guncelle((t) => {
          if (t.oyun) return false;
          t.oyun = o.id;
          t.oyunDurumu = o.motor.yeniOyun();
        })),
      },
      h('span', { class: 'kart-simge' }, ikon(o.id)),
      h('b', {}, o.ad),
      h('small', {}, o.aciklama),
      h('span', { class: 'kart-kisi' }, o.enAz === o.enCok ? `${o.enAz} kişi` : `${o.enAz}–${o.enCok} kişi`),
      )),
      h('div', { class: 'oyun-karti yakinda' },
        h('span', { class: 'kart-simge' }, ikon('arti')),
        h('b', {}, 'Daha fazlası yolda'),
        h('small', {}, 'Yeni oyunlar eklendikçe burada görünecek.')),
    ),
  );
}

// ------------------------------------------------------------------ başlat
ciz();
const baslangicKodu = davetKodu || depo.al('og_son');
const zatenUye = !davetKodu || davetKodu === depo.al('og_son');
if (ben.ad && baslangicKodu && ag.kodGecerliMi(baslangicKodu) && zatenUye) {
  // Sayfa yenilendiyse son odaya sessizce geri bağlan.
  mesgulIken(() => baglanVeKatil(baslangicKodu)).then(() => { if (!oda) ciz(); });
}
