// Uygulamanın ana dosyası: giriş ekranı, oda, lobi ve oyun ekranları arasında geçiş.

import { h, toast, serit, avatar, dugme, onayla } from './ui.js?v=4';
import { depo } from './yardim.js';
import * as ag from './ag.js?v=5';
import { OYUNLAR, oyunBul } from './oyunlar.js?v=37';
import { ses } from './ses.js';
import { ikon, logoIsareti, kodTaslari } from './ikon.js?v=11';

const RENKLER = ['#ec5a45', '#f3b53a', '#5b9cf0', '#efe6d2', '#e8853d', '#5fc0a8', '#e07a9a', '#a98fe0'];
const EN_COK_OYUNCU = 8;
const app = document.getElementById('app');

let testAdi = null;
try { testAdi = sessionStorage.getItem('og_test_ad'); } catch { /* yok say */ }
const EMOJILER = ['😎', '🦊', '🐼', '🐸', '🦁', '🐯', '🐵', '🐙', '🦄', '🐲', '🐧', '🐝',
  '👻', '🤖', '👽', '🤠', '🥷', '🧙', '🍕', '🍉', '🌵', '🔥', '⚡', '🎸'];
const ben = {
  id: kimlikAl(),
  ad: testAdi || depo.al('og_ad', ''),
  emoji: testAdi ? '' : depo.al('og_emoji', ''),
  renk: testAdi ? '' : depo.al('og_renk', ''), // tercih edilen renk; odada boşsa bu verilir
};
let oda = null;               // { kod, durum, surum }
let cevrimici = new Set();
let mesgul = false;
let katildim = false;        // odaya kaydımız yazıldı mı
let bagli = false;           // anlık bağlantı açık mı
let baglanamayanKod = '';    // bağlantı hatası yüzünden girilemeyen oda: girişte "Yeniden dene" çıkar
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
  uyanikTut();
}

// ------------------------------------------------------------------ ekran uyumasın
// Oyun açıkken telefonun ekranı kendiliğinden kararmasın (Wake Lock).
// Sekme arka plana geçince tarayıcı kilidi kendisi bırakır; geri gelince yeniden isteriz.
let ekranKilidi = null;
let kilitIsteniyor = false;
async function uyanikTut() {
  if (!('wakeLock' in navigator)) return;
  const istiyoruz = !!(oda && oda.durum.oyun) && !document.hidden;
  if (istiyoruz && !ekranKilidi && !kilitIsteniyor) {
    kilitIsteniyor = true;
    try {
      ekranKilidi = await navigator.wakeLock.request('screen');
      ekranKilidi.addEventListener('release', () => { ekranKilidi = null; });
      if (!(oda && oda.durum.oyun)) { ekranKilidi.release(); ekranKilidi = null; } // bu arada oyun bitti
    } catch { /* izin yok ya da pil tasarrufu: sorun değil */ }
    kilitIsteniyor = false;
  } else if (!istiyoruz && ekranKilidi) {
    const k = ekranKilidi;
    ekranKilidi = null;
    k.release().catch(() => {});
  }
}
document.addEventListener('visibilitychange', uyanikTut);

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

  const onizleme = () => avatar({ ad: ben.ad || '?', emoji: ben.emoji, renk: ben.renk || RENKLER[0] });
  const avatarDugmesi = h('button', {
    type: 'button', class: 'avatar-dugme', title: 'Avatarını seç', 'aria-label': 'Avatarını seç',
    onclick: async () => {
      const secim = await avatarSec({ doluRenkler: [] });
      if (!secim) return;
      avatarKaydet(secim);
      avatarDugmesi.replaceChildren(onizleme());
    },
  }, onizleme());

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
      h('div', { class: 'satir ad-satiri' },
        avatarDugmesi,
        h('input', {
          id: 'ad-girdi', class: 'girdi', type: 'text', maxlength: '14', placeholder: 'Örn. Akif', value: ben.ad,
          autocomplete: 'nickname',
          oninput: (e) => { ben.ad = e.target.value; avatarDugmesi.replaceChildren(onizleme()); },
        }),
      ),
    ),
    baglanamayanKod
      ? h('div', { class: 'kutu vurgulu' },
        h('h2', {}, `${baglanamayanKod} odasına bağlanılamadı`),
        h('p', { class: 'ipucu' }, 'İnternetini kontrol et, sonra yeniden dene.'),
        dugme('Yeniden dene', () => odayaGir(baglanamayanKod), 'birincil genis'))
      : null,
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
    sonOda && !davetKodu && sonOda !== baglanamayanKod
      ? dugme(`↩ Son odana dön (${sonOda})`, () => odayaGir(sonOda), 'hayalet genis')
      : null,
    davetKodu ? dugme('Kendi odamı kurmak istiyorum', () => { davetKodu = ''; ciz(); }, 'hayalet genis') : null,
  );
}

// ------------------------------------------------------------------ avatar
// Emoji ve renk seçme penceresi. doluRenkler: odada başkasının kullandığı renkler.
// Promise<{ emoji, renk } | null> döner.
function avatarSec({ doluRenkler = [] } = {}) {
  return new Promise((coz) => {
    let emoji = ben.emoji || '';
    let renk = ben.renk && !doluRenkler.includes(ben.renk) ? ben.renk : (RENKLER.find((r) => !doluRenkler.includes(r)) || RENKLER[0]);
    const onizleme = h('div', { class: 'avatar-onizleme' });
    const emojiIzgara = h('div', { class: 'secici-izgara' });
    const renkIzgara = h('div', { class: 'secici-izgara renkler' });

    const tazeleSecici = () => {
      onizleme.replaceChildren(avatar({ ad: ben.ad || '?', emoji, renk }), h('b', {}, (ben.ad || '').trim() || 'Sen'));
      emojiIzgara.replaceChildren(
        h('button', {
          type: 'button', class: 'secici harf' + (!emoji ? ' secili' : ''), title: 'Baş harfim', 'aria-pressed': String(!emoji),
          onclick: () => { emoji = ''; tazeleSecici(); },
        }, ((ben.ad || '').trim().slice(0, 1) || 'A').toLocaleUpperCase('tr-TR')),
        ...EMOJILER.map((e) => h('button', {
          type: 'button', class: 'secici' + (e === emoji ? ' secili' : ''), 'aria-pressed': String(e === emoji),
          onclick: () => { emoji = e; ses.tik(); tazeleSecici(); },
        }, e)),
      );
      renkIzgara.replaceChildren(...RENKLER.map((r) => {
        const dolu = doluRenkler.includes(r);
        return h('button', {
          type: 'button', class: 'secici renk' + (r === renk ? ' secili' : '') + (dolu ? ' dolu' : ''),
          style: { background: r }, disabled: dolu, title: dolu ? 'Bu renk başkasında' : 'Bu rengi seç',
          'aria-label': dolu ? 'Dolu renk' : 'Renk', 'aria-pressed': String(r === renk),
          onclick: () => { renk = r; ses.tik(); tazeleSecici(); },
        });
      }));
    };

    const kapat = (sonuc) => { perde.remove(); document.removeEventListener('keydown', tus); coz(sonuc); };
    const tus = (e) => { if (e.key === 'Escape') kapat(null); };
    const perde = h('div', { class: 'perde', onclick: (e) => { if (e.target === perde) kapat(null); } },
      h('div', { class: 'onay avatar-secici', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Avatarını seç' },
        onizleme,
        h('p', { class: 'etiket' }, 'Simge'),
        emojiIzgara,
        h('p', { class: 'etiket' }, 'Renk'),
        renkIzgara,
        h('div', { class: 'satir' },
          h('button', { type: 'button', class: 'dugme hayalet esnek', onclick: () => kapat(null) }, 'Vazgeç'),
          h('button', { type: 'button', class: 'dugme birincil esnek', onclick: () => kapat({ emoji, renk }) }, 'Tamam'),
        ),
      ),
    );
    tazeleSecici();
    document.addEventListener('keydown', tus);
    document.body.append(perde);
  });
}

function avatarKaydet({ emoji, renk }) {
  ben.emoji = emoji;
  ben.renk = renk;
  if (!testAdi) { depo.koy('og_emoji', emoji); depo.koy('og_renk', renk); }
}

async function odadaAvatarDegistir() {
  const doluRenkler = oda.durum.oyuncular.filter((o) => o.id !== ben.id).map((o) => o.renk);
  const secim = await avatarSec({ doluRenkler });
  if (!secim) return;
  avatarKaydet(secim);
  mesgulIken(() => ag.guncelle((d) => {
    const kayit = d.oyuncular.find((o) => o.id === ben.id);
    if (!kayit) return false;
    if (d.oyuncular.some((o) => o.id !== ben.id && o.renk === secim.renk)) throw new Error('Bu rengi az önce başkası aldı, başka renk seç.');
    if (kayit.renk === secim.renk && (kayit.emoji || '') === secim.emoji) return false;
    kayit.renk = secim.renk;
    if (secim.emoji) kayit.emoji = secim.emoji; else delete kayit.emoji;
  }));
}

function odaKur() {
  if (!adKontrol()) return;
  mesgulIken(async () => {
    const kod = await ag.odaKur({
      kurucu: ben.id,
      oyuncular: [kendiKaydim(ben.renk || RENKLER[0])],
      oyun: null,
      oyunDurumu: null,
    });
    await baglanVeKatil(kod);
  });
}

function kendiKaydim(renk) {
  const kayit = { id: ben.id, ad: ben.ad, renk };
  if (ben.emoji) kayit.emoji = ben.emoji;
  return kayit;
}

function odayaGir(kod) {
  if (!adKontrol()) return;
  mesgulIken(() => baglanVeKatil(kod));
}

async function baglanVeKatil(kod) {
  baglanamayanKod = '';
  cevrimici = new Set();
  bagli = false;
  kurucuYokSure = 0;
  try {
    await ag.baglan(kod, ben, {
      degisim: (yeni) => { const once = oda; oda = yeni; kurucuBildir(once); kontrolEt(); ciz(); },
      cevrimici: (idler) => {
        cevrimici = new Set(idler);
        if (!kurucuKopuk()) kurucuYokSure = 0;
        if (oda) ciz();
      },
      baglanti: (durum) => {
        bagli = durum === 'SUBSCRIBED';
        kurucuYokSure = 0;
        if (durum === 'SUBSCRIBED') serit('');
        else if (durum === 'CHANNEL_ERROR' || durum === 'TIMED_OUT') serit('Bağlantı koptu, yeniden bağlanılıyor…');
      },
    });
    await ag.guncelle((d) => {
      const kayit = d.oyuncular.find((o) => o.id === ben.id);
      // Kurucu artık listede yoksa (herkes çıkmışsa) giren kişi devralır, oda kilitli kalmasın.
      const sahipsiz = !d.oyuncular.some((o) => o.id === d.kurucu);
      if (sahipsiz) d.kurucu = ben.id;
      if (kayit) {
        if (!sahipsiz && kayit.ad === ben.ad && (kayit.emoji || '') === (ben.emoji || '')) return false;
        kayit.ad = ben.ad;
        if (ben.emoji) kayit.emoji = ben.emoji; else delete kayit.emoji;
        return;
      }
      if (d.oyuncular.length >= EN_COK_OYUNCU) throw ag.hata('Oda dolu.', 'dolu');
      const kullanilan = new Set(d.oyuncular.map((o) => o.renk));
      const renk = (ben.renk && !kullanilan.has(ben.renk) ? ben.renk : null)
        || RENKLER.find((r) => !kullanilan.has(r)) || RENKLER[d.oyuncular.length % RENKLER.length];
      d.oyuncular.push(kendiKaydim(renk));
    });
    katildim = true;
    depo.koy('og_son', kod);
    davetKodu = '';
    history.replaceState(null, '', '?oda=' + kod);
  } catch (e) {
    katildim = false;
    await ag.ayril();
    oda = null;
    if (e.kod === 'yok' || e.kod === 'dolu') {
      if (depo.al('og_son') === kod) depo.sil('og_son');
    } else if (!e.kod) baglanamayanKod = kod;
    ciz();
    throw e;
  }
}

// ------------------------------------------------------------------ kurucu devri
// Kurucu kesintisiz bu kadar çevrimdışı kalırsa sıradaki çevrimiçi oyuncu kurucu olur.
const KURUCU_BEKLEME = 30000;
const DENETIM_ARASI = 5000;
let kurucuYokSure = 0;
let sonDenetim = 0;
let devrediliyor = false;

// Kendimizi listede görmüyorsak liste boş ya da eskidir: kimse hakkında karar verme.
function kurucuKopuk() {
  return !!oda && katildim && bagli && cevrimici.has(ben.id) && !cevrimici.has(oda.durum.kurucu);
}
const siradakiKurucu = (d) => d.oyuncular.find((o) => cevrimici.has(o.id))?.id;

function kurucuDenetle() {
  const gecen = Date.now() - sonDenetim;
  sonDenetim = Date.now();
  // Arada büyük boşluk varsa telefon uyumuştur: baştan say.
  if (!kurucuKopuk() || gecen < 0 || gecen > DENETIM_ARASI * 3) { kurucuYokSure = 0; return; }
  kurucuYokSure += gecen;
  if (kurucuYokSure >= KURUCU_BEKLEME && siradakiKurucu(oda.durum) === ben.id) kurucuyuDevral();
}

async function kurucuyuDevral() {
  if (devrediliyor) return;
  devrediliyor = true;
  const eski = oda.durum.kurucu;
  try {
    if (await ag.baglantiCanliMi(ben) && kurucuKopuk()) {
      await ag.guncelle((d) => {
        if (d.kurucu !== eski || cevrimici.has(eski) || siradakiKurucu(d) !== ben.id) return false;
        d.kurucu = ben.id;
      });
    }
  } catch { /* bir süre sonra yeniden denenir */ }
  kurucuYokSure = 0;
  devrediliyor = false;
}
setInterval(kurucuDenetle, DENETIM_ARASI);

function kurucuBildir(once) {
  const d = oda.durum;
  if (!katildim || !once || once.kod !== oda.kod || once.durum.kurucu === d.kurucu) return;
  const yeni = d.oyuncular.find((o) => o.id === d.kurucu);
  if (yeni) toast(yeni.id === ben.id ? 'Artık oda kurucusu sensin.' : `Yeni oda kurucusu: ${yeni.ad}`);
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
        // Kuruculuk bağlı olan birine geçsin; kimse bağlı değilse sıradakine (o da kopuksa devir devreye girer).
        if (d.kurucu === ben.id) d.kurucu = siradakiKurucu(d) || d.oyuncular[0]?.id || d.kurucu;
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
    oda.durum.oyun && oda.durum.kurucu === ben.id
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
      icerik = h('div', { class: 'sayfa' }, h('p', {}, 'Bu ekran çizilemedi.'),
        dugme('Sayfayı yenile', () => location.reload(), 'birincil genis'),
        d.kurucu === ben.id
          ? dugme('Oyunlara dön', lobiyeDon, 'genis')
          : h('p', { class: 'ipucu ortali' }, 'Düzelmezse kurucudan oyunlara dönmesini iste.'));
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
    donusDugmesi: () => donusDugmesi(oyun),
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

// ------------------------------------------------------------------ oyunu değiştirme: yalnız kurucu
const yalnizKurucu = 'Oyunu yalnız oda kurucusu değiştirebilir.';
// Casus'un sonuç ekranı puan tablosunun durduğu bitiş ekranıdır; öteki oyunlarda bitiş 'bitti'.
const bitisMi = (oyunId, s) => s?.faz === 'bitti' || (oyunId === 'casus' && s?.faz === 'sonuc');
const ortadaMi = (oyunId, s) => !!s && s.faz !== 'ayar' && !bitisMi(oyunId, s);

// Oyun ekranlarındaki "← Oyunlara dön". Kurucu olmayana ayar ve bitişte kısa bilgi, oyun ortasında hiçbir şey.
function donusDugmesi(oyun) {
  const d = oda.durum;
  if (d.kurucu === ben.id) return dugme('← Oyunlara dön', lobiyeDon, 'hayalet genis');
  if (ortadaMi(oyun.id, d.oyunDurumu)) return null;
  return h('p', { class: 'ipucu ortali' }, 'Oyunlara yalnız kurucu dönebilir.');
}

async function lobiyeDon() {
  const d = oda?.durum;
  if (!d?.oyun) return;
  if (d.kurucu !== ben.id) { toast(yalnizKurucu); return; }
  const oyunId = d.oyun;
  const ortada = ortadaMi(oyunId, d.oyunDurumu);
  if (ortada && !(await onayla('Oyun herkes için bitecek. Oyunlara dönelim mi?', { evet: 'Dönelim' }))) return;
  if (bitisMi(oyunId, d.oyunDurumu) && !(await onayla('Sonuçlar herkeste kapanacak. Oyunlara dönelim mi?', { evet: 'Dönelim' }))) return;
  mesgulIken(() => ag.guncelle((t) => {
    // Yetkiye yazma anındaki durumdan bakılır; onay açıkken kuruculuk ya da oyun değişmiş olabilir.
    if (t.kurucu !== ben.id) throw new Error(yalnizKurucu);
    if (t.oyun !== oyunId) return false;
    if (!ortada && ortadaMi(oyunId, t.oyunDurumu)) throw new Error('Oyun bu sırada başladı, yeniden bas.');
    t.oyun = null;
    t.oyunDurumu = null;
  }));
}

// "+" kartı: yeni oyun fikri yazma penceresi. Fikirler Supabase'e gider, sadece site sahibi görür.
function fikirPenceresi() {
  const alan = h('textarea', {
    class: 'girdi fikir-alani', maxlength: '500', rows: '5', 'aria-label': 'Oyun fikrin',
    placeholder: 'Ör. Herkesin gizlice bir şarkı seçtiği, diğerlerinin mırıldanarak bulmaya çalıştığı bir oyun…',
  });
  const sayac = h('small', { class: 'fikir-sayac' }, '0/500');
  alan.addEventListener('input', () => { sayac.textContent = `${alan.value.length}/500`; });
  const kapat = () => { perde.remove(); document.removeEventListener('keydown', tus); };
  const tus = (e) => { if (e.key === 'Escape') kapat(); };
  const gonder = () => {
    const fikir = alan.value.trim();
    if (fikir.length < 3) { toast('Biraz daha anlat 🙂'); alan.focus(); return; }
    mesgulIken(async () => {
      await ag.fikirGonder(ben.ad, fikir);
      kapat();
      ses.dogru();
      toast('Fikrin gönderildi, teşekkürler! 💡');
    });
  };
  const perde = h('div', { class: 'perde', onclick: (e) => { if (e.target === perde) kapat(); } },
    h('div', { class: 'onay fikir-kutusu', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Oyun fikri gönder' },
      h('p', {}, '💡 Yeni oyun fikrin ne?'),
      h('small', { class: 'ipucu' }, 'Nasıl oynanır, kaç kişi, ne eğlenceli? Kısaca yaz, biz okuyup değerlendiririz.'),
      alan,
      sayac,
      h('div', { class: 'satir' },
        h('button', { type: 'button', class: 'dugme hayalet esnek', onclick: kapat }, 'Vazgeç'),
        h('button', { type: 'button', class: 'dugme birincil esnek', onclick: gonder }, 'Gönder'),
      ),
    ),
  );
  document.addEventListener('keydown', tus);
  document.body.append(perde);
  alan.focus();
}

// Kişi yetmiyorsa nedenini döndürür, yetiyorsa null.
// Fazla kişi engel değil: ör. 101 Okey'de masaya oturamayanlar izler.
function kisiEngeli(oyun, kac) {
  if (kac < oyun.enAz) return `${oyun.enAz - kac} kişi daha lazım`;
  return null;
}

function lobi() {
  const d = oda.durum;
  const kurucuyum = d.kurucu === ben.id;

  const oyuncuSatiri = (o) => h('div', { class: 'oyuncu' },
    o.id === ben.id
      ? h('button', { type: 'button', class: 'avatar-dugme', title: 'Avatarını değiştir', 'aria-label': 'Avatarını değiştir', onclick: odadaAvatarDegistir },
        avatar(o, { cevrimici: cevrimici.has(o.id) }), h('span', { class: 'kalem', 'aria-hidden': 'true' }, '✎'))
      : avatar(o, { cevrimici: cevrimici.has(o.id) }),
    h('span', { class: 'esnek' }, o.ad, o.id === ben.id ? h('em', {}, ' (sen)') : null),
    o.id === d.kurucu ? h('span', { class: 'rozet' }, 'kurucu') : null,
    kurucuyum && o.id !== ben.id
      ? h('button', {
        type: 'button', class: 'kucuk-x', title: 'Odadan çıkar', 'aria-label': `Odadan çıkar: ${o.ad}`,
        onclick: async () => {
          if (!(await onayla(`${o.ad} odadan çıkarılsın mı?`, { evet: 'Çıkar' }))) return;
          mesgulIken(() => ag.guncelle((t) => { t.oyuncular = t.oyuncular.filter((x) => x.id !== o.id); }));
        },
      }, '×')
      : null,
  );

  const secenKisi = () => {
    const k = oda.durum.oyuncular.find((o) => o.id === oda.durum.kurucu);
    return 'Oyunu kurucu seçiyor' + (k ? `: ${k.ad}` : '');
  };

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
    kurucuyum ? null : h('p', { class: 'ipucu' }, secenKisi()),
    h('div', { class: 'oyun-kartlari' },
      OYUNLAR.map((o) => {
        const engel = kisiEngeli(o, d.oyuncular.length);
        return h('button', {
          type: 'button', class: 'oyun-karti' + (engel ? ' kilitli' : ''), style: { '--vurgu': o.renk },
          'aria-disabled': engel ? 'true' : null,
          onclick: () => {
            if (oda.durum.kurucu !== ben.id) { toast(secenKisi()); return; }
            if (engel) { toast(`${o.ad}: ${engel}`); return; }
            mesgulIken(() => ag.guncelle((t) => {
              if (t.kurucu !== ben.id) throw new Error(yalnizKurucu);
              if (t.oyun) return false;
              const tEngel = kisiEngeli(o, t.oyuncular.length);
              if (tEngel) throw new Error(`${o.ad}: ${tEngel}`);
              t.oyun = o.id;
              t.oyunDurumu = o.motor.yeniOyun();
            }));
          },
        },
        h('span', { class: 'kart-simge' }, ikon(o.id)),
        h('b', {}, o.ad),
        h('small', {}, o.aciklama),
        engel
          ? h('span', { class: 'kart-kisi eksik' }, engel)
          : d.oyuncular.length > o.enCok
            ? h('span', { class: 'kart-kisi' }, `${o.enCok} kişi oynar, kalanlar izler`)
            : h('span', { class: 'kart-kisi' }, o.enAz === o.enCok ? `${o.enAz} kişi` : `${o.enAz}–${o.enCok} kişi`),
        );
      }),
      h('button', { type: 'button', class: 'oyun-karti yakinda', onclick: fikirPenceresi },
        h('span', { class: 'kart-simge' }, ikon('arti')),
        h('b', {}, 'Daha fazlası yolda'),
        h('small', {}, 'Yeni oyunlar eklendikçe burada görünecek.'),
        h('span', { class: 'kart-fikir' }, '💡 Oyun fikrin mi var? Dokun, yaz')),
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
