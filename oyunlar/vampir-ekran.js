// "Vampir Köylü" ekranları.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=8';
import * as m from './vampir.js?v=1';

let sonBaglam = null;
let sonDurum = null;
let kart = { anahtar: '', acik: false };
let kartZamani;
const DONUS_MS = 350; // anim-kartlar.css'teki süreyle aynı
let gonderilen = '';
let calinanSon = '';

// ---------------------------------------------------------------- sayaçlar ve yöneten telefonun işleri
setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || !s.oyuncular) return;
  const el = document.getElementById('vk-sure');
  if (el) {
    const kalan = Number(el.dataset.bitis) - Date.now();
    const sn = Math.max(0, Math.ceil(kalan / 1000));
    el.textContent = `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
    el.classList.toggle('az', kalan < 20000);
  }
  const yoneten = s.anlatici || c.kurucu;
  if (yoneten !== c.ben.id) return;
  const simdi = Date.now();
  let is = null;
  if (s.avci && simdi > s.avci.bitis) is = ['avci', (s2) => m.avciSuresiDoldu(s2)];
  else if (!s.anlatici && s.faz === 'gunduz' && simdi > s.bitis) is = ['oylama', (s2) => m.oylamayaGec(s2)];
  if (!is) return;
  const anahtar = `${is[0]}-${s.gun}-${s.faz}`;
  if (gonderilen === anahtar) return;
  gonderilen = anahtar;
  c.ses.bildirim();
  c.hamleSirali(is[1]);
}, 400);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  const anlatici = s.anlatici === c.ben.id;
  if (s.faz === 'bitti') return bitisEkrani(c, s);
  if (anlatici) return anlaticiEkrani(c, s);
  const ben = m.kim(s, c.ben.id);
  if (!ben) return izleyiciEkrani(c, s, 'Bu oyuna sonradan geldin, izliyorsun.');
  if (s.faz === 'rol') return rolEkrani(c, s, ben);
  if (!ben.canli) return izleyiciEkrani(c, s, null);
  if (s.faz === 'gece') return geceEkrani(c, s, ben);
  if (s.faz === 'sabah') return sabahEkrani(c, s, ben);
  if (s.faz === 'gunduz') return gunduzEkrani(c, s, ben);
  if (s.faz === 'oylama') return oylamaEkrani(c, s, ben);
  return asildiEkrani(c, s, ben);
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const kurucuMu = (c) => c.kurucu === c.ben.id;
// Otomatik modda sıradaki adıma herkes geçebilir; anlatıcı modunda sadece anlatıcı
const gecebilirim = (c, s) => !s.anlatici;

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), disabled: kilitli && aktif !== id,
      onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

function sureEtiketi(bitis) {
  const sn = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
  return h('span', { id: 'vk-sure', class: 'sayac', 'data-bitis': bitis }, `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`);
}

function ust(s, yazi, ek) {
  return h('div', { class: 'ilerleme' }, h('span', {}, yazi), h('div', { class: 'esnek' }), ek);
}

function rolOzeti(s, sayi) {
  const r = m.rolListesi(s, sayi);
  if (!r) return 'Seçili roller oyuncu sayısından fazla!';
  const say = {};
  for (const x of r) say[x] = (say[x] || 0) + 1;
  return Object.entries(say).map(([k, n]) => (n > 1 ? `${n} ${m.ROLLER[k].ad.toLocaleLowerCase('tr')}` : m.ROLLER[k].ad)).join(', ');
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const kilit = !kurucu;
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg));
  const oynayan = m.oyuncuIdleri(s, c.oyuncular).length;
  const rolKutusu = (r, { acik, degisir }) => h(degisir && kurucu ? 'button' : 'div', {
    type: degisir && kurucu ? 'button' : null,
    class: 'vk-rol-secim' + (acik ? ' acik' : ''),
    onclick: degisir && kurucu ? () => { c.ses.tik(); c.hamle((s2) => m.rolAyarla(s2, r, !acik)); } : null,
  },
  h('div', { class: 'satir ortala-sol' },
    h('b', { class: 'esnek' }, m.ROLLER[r].ad),
    degisir ? h('span', { class: 'vk-anahtar' + (acik ? ' acik' : '') }, acik ? 'Var' : 'Yok') : h('small', { class: 'soluk' }, r === 'koylu' ? 'kalanlar' : 'her zaman')),
  h('small', {}, m.ROLLER[r].aciklama));

  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Herkese gizli bir rol gelir. ', h('b', {}, 'Gece'), ' herkes telefonundan gizlice bir seçim yapar.'),
        h('li', {}, h('b', {}, 'Sabah'), ' gece olanlar açıklanır. ', h('b', {}, 'Gündüz'), ' tartışıp oylarsınız, en çok oy alan asılır.'),
        h('li', {}, 'Vampirler bitince köy, vampirler köye eşit olunca vampirler kazanır.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Oyunu kim yönetsin?'),
      cipler([['otomatik', 'Site yönetsin'], ['anlatici', 'Bir oyuncu anlatsın']], s.ayar.yonetim, (v) => ayarla({ yonetim: v }), kilit),
      s.ayar.yonetim === 'anlatici' ? [
        h('p', { class: 'ipucu' }, 'Anlatıcı oynamaz; bütün rolleri ve gece seçimlerini görür, geceyi sesli anlatır, geçişleri o yapar.'),
        cipler(c.oyuncular.map((o) => [o.id, o.id === c.ben.id ? 'Sen' : o.ad]), s.ayar.anlatici, (v) => ayarla({ anlatici: v }), kilit),
      ] : h('p', { class: 'ipucu' }, 'Herkes oynar; site geceyi ve oylamayı kendisi yönetir.'),
      h('h3', {}, 'Vampir sayısı'),
      cipler([1, 2, 3].map((n) => [n, `${n} vampir`]), s.ayar.vampir, (v) => ayarla({ vampir: v }), kilit),
      h('h3', {}, 'Ölenin rolü açıklansın mı?'),
      cipler([[true, 'Evet, herkes görsün'], [false, 'Hayır, oyun sonunda']], s.ayar.rolAcik, (v) => ayarla({ rolAcik: v }), kilit),
      h('h3', {}, 'Gündüz tartışma süresi'),
      cipler(m.TARTISMA.map((n) => [n, `${n} dk`]), s.ayar.tartisma, (v) => ayarla({ tartisma: v }), kilit),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Roller'),
      h('div', { class: 'vk-roller' },
        rolKutusu('vampir', { acik: true }),
        rolKutusu('koylu', { acik: true }),
        m.OZEL_ROLLER.map((r) => rolKutusu(r, { acik: !!s.ayar.roller[r], degisir: true }))),
      h('p', { class: 'ipucu' }, `${oynayan} oyuncu: `, h('b', {}, rolOzeti(s, oynayan))),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Rolleri dağıt', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// Kart dönüşü aç/kapa başına bir kez oynar; araya yeniden çizim girerse kaldığı yerden sürer.
function dondur(el) {
  const gecen = Date.now() - kart.donus;
  if (gecen < DONUS_MS) {
    el.classList.add('donuyor');
    el.style.setProperty('--rol-gecen', -gecen + 'ms');
  }
  return el;
}

// ---------------------------------------------------------------- rol kartı (her ekranda açılıp kapanır)
function rolKarti(c, s, ben, { buyuk = false } = {}) {
  const anahtar = `${s.gun}-${s.faz}-${ben.rol}`;
  if (kart.anahtar !== anahtar) kart = { anahtar, acik: false };
  const ac = () => {
    kart.acik = !kart.acik;
    kart.donus = Date.now();
    clearTimeout(kartZamani);
    if (kart.acik) kartZamani = setTimeout(() => { kart.acik = false; kart.donus = Date.now(); c.yenidenCiz(); }, 8000);
    c.ses.tik();
    c.yenidenCiz();
  };
  if (!kart.acik) {
    return dondur(h('button', { type: 'button', class: 'rol-kart kapali' + (buyuk ? '' : ' vk-kucuk-kart'), onclick: ac },
      buyuk ? h('div', { class: 'rol-simge' }, '🙈') : null,
      h('b', {}, buyuk ? 'Rolünü görmek için dokun' : 'Rolüne bak'),
      buyuk ? h('small', {}, 'Ekranını kimseye gösterme!') : null));
  }
  const r = m.ROLLER[ben.rol];
  const vampirler = ben.rol === 'vampir' ? s.oyuncular.filter((o) => o.rol === 'vampir' && o.id !== ben.id) : [];
  return dondur(h('button', { type: 'button', class: 'rol-kart acik vk-rol-' + ben.rol, onclick: ac },
    h('small', {}, 'Rolün'),
    h('b', { class: 'rol-buyuk' }, r.ad),
    h('small', { class: 'vk-aciklama' }, r.aciklama),
    vampirler.length ? h('small', {}, 'Diğer vampir: ', h('b', {}, vampirler.map((o) => ad(c, o.id)).join(', '))) : null,
    ben.rol === 'gozcu' && s.gozcuGecmis.length ? h('small', {}, 'Baktıkların: ', s.gozcuGecmis.map((g) => `${ad(c, g.hedef)} ${g.vampir ? '🧛' : '✓'}`).join(' · ')) : null,
    h('span', { class: 'rol-gizle' }, 'Gizlemek için dokun'),
  ));
}

function rolEkrani(c, s, ben) {
  const gordum = s.gordu.includes(c.ben.id);
  const kartEl = rolKarti(c, s, ben, { buyuk: true });
  // Karta dokunulduktan sonra sayfa girişi tekrar oynamasın, dönüşü örtüyor
  return h('div', { class: 'sayfa' + (kart.donus ? '' : ' giris-anim') },
    h('div', { class: 'sonuc-baslik' }, 'Roller dağıtıldı'),
    kartEl,
    gordum
      ? h('p', { class: 'ipucu ortali' }, s.anlatici ? 'Anlatıcının geceyi başlatmasını bekliyoruz…' : `Herkesin rolüne bakması bekleniyor (${s.gordu.length}/${s.oyuncular.length})`)
      : dugme('Rolümü gördüm ✓', () => c.hamle((s2) => m.rolGordum(s2, c.ben.id)), 'birincil genis'),
  );
}

// ---------------------------------------------------------------- gece
const GECE_SORU = {
  vampir: 'Bu gece kimi avlıyorsunuz?',
  doktor: 'Bu gece kimi koruyorsun?',
  gozcu: 'Bu gece kime bakıyorsun?',
  koylu: 'Kimden şüpheleniyorsun?',
  avci: 'Kimden şüpheleniyorsun?',
  deli: 'Kimden şüpheleniyorsun?',
};

function geceEkrani(c, s, ben) {
  const secim = s.gece.secim[c.ben.id];
  const vampirSecimleri = ben.rol === 'vampir'
    ? Object.fromEntries(s.oyuncular.filter((o) => o.rol === 'vampir' && o.canli && o.id !== ben.id).map((o) => [o.id, s.gece.secim[o.id]]))
    : {};
  const kilitli = ben.rol === 'gozcu' && !!secim;
  const bekleyen = m.canlilar(s).filter((o) => !s.gece.secim[o.id]).length;
  const adaylar = m.canlilar(s).filter((o) => {
    if (ben.rol === 'vampir') return o.rol !== 'vampir';
    if (ben.rol === 'doktor') return true;
    return o.id !== ben.id;
  });

  return h('div', { class: 'sayfa vk-gece' },
    ust(s, `🌙 ${s.gun}. gece`, null),
    rolKarti(c, s, ben),
    h('div', { class: 'sonuc-baslik' }, GECE_SORU[ben.rol]),
    h('p', { class: 'ipucu ortali' }, 'Telefonunu kimseye gösterme. Herkes bir seçim yapar, gece öyle biter.'),
    h('div', { class: 'secenekler' }, adaylar.map((o) => {
      const yasak = ben.rol === 'doktor' && o.id === s.doktorSon;
      const arkadas = Object.entries(vampirSecimleri).filter(([, h2]) => h2 === o.id).map(([id]) => ad(c, id));
      return h('button', {
        type: 'button', class: 'secenek' + (secim === o.id ? ' secili' : '') + (yasak ? ' soluk' : ''),
        disabled: kilitli || yasak,
        onclick: () => { c.ses.tik(); c.hamle((s2) => m.geceSecimi(s2, c.ben.id, o.id)); },
      }, avatar(c.kisi(o.id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, o.id)),
      yasak ? h('small', { class: 'soluk' }, 'dün korudun') : null,
      arkadas.length ? h('small', { class: 'vk-arkadas' }, `🧛 ${arkadas.join(', ')}`) : null);
    })),
    ben.rol === 'gozcu' && s.gece.gozcu
      ? h('div', { class: 'vk-gozcu-sonuc' + (s.gece.gozcu.vampir ? ' vampir' : '') },
        h('b', {}, ad(c, s.gece.gozcu.hedef)), s.gece.gozcu.vampir ? ' bir VAMPİR! 🧛' : ' vampir değil.')
      : null,
    secim ? h('p', { class: 'ipucu ortali' }, `Seçimin: ${ad(c, secim)}. ${bekleyen ? `${bekleyen} kişi bekleniyor…` : ''}${kilitli ? '' : ' Gece bitene kadar değiştirebilirsin.'}`) : null,
    !s.anlatici && kurucuMu(c) && bekleyen ? h('div', { class: 'alt-not' },
      h('button', {
        type: 'button', class: 'bag',
        onclick: async () => { if (await onayla(`${bekleyen} kişi henüz seçmedi. Beklemeden sabahı açalım mı?`, { evet: 'Aç' })) c.hamle((s2) => m.geceyiBitir(s2)); },
      }, 'Beklemeden sabahı aç')) : null,
  );
}

// ---------------------------------------------------------------- sabah / avcı
function sabahDuyurusu(c, s) {
  const sb = s.sabah;
  if (!sb.olen) {
    return h('div', { class: 'vk-duyuru' }, h('div', { class: 'vk-duyuru-simge' }, '🌅'),
      h('b', {}, 'Bu gece kimse ölmedi!'), sb.kurtarildi ? h('small', {}, 'Biri son anda kurtarıldı…') : null);
  }
  return h('div', { class: 'vk-duyuru olum' }, h('div', { class: 'vk-duyuru-simge' }, '🩸'),
    avatar(c.kisi(sb.olen)),
    h('b', {}, `${ad(c, sb.olen)} bu gece öldürüldü.`),
    s.ayar.rolAcik ? h('small', {}, `Rolü: ${m.ROLLER[m.rolu(s, sb.olen)].ad}`) : null);
}

function avciPaneli(c, s) {
  if (!s.avci) return null;
  const avciBenim = s.avci.id === c.ben.id;
  const yetkili = s.anlatici === c.ben.id;
  if (!avciBenim && !yetkili) {
    return h('div', { class: 'kutu ortali' }, h('p', {}, `🏹 Avcı ${ad(c, s.avci.id)} yanında götüreceği kişiyi seçiyor…`), sureEtiketi(s.avci.bitis));
  }
  return h('div', { class: 'kutu' },
    h('h3', {}, avciBenim ? '🏹 Avcısın! Son nefesinde kimi götürüyorsun?' : `🏹 ${ad(c, s.avci.id)} adına seç (anlatıcı)`),
    h('div', { class: 'satir ortala-sol' }, h('span', { class: 'esnek ipucu' }, 'Süre dolarsa kimseyi götürmeden ölür.'), sureEtiketi(s.avci.bitis)),
    h('div', { class: 'secenekler' }, m.canlilar(s).map((o) => h('button', {
      type: 'button', class: 'secenek',
      onclick: async () => { if (await onayla(`${ad(c, o.id)} seninle gelsin mi?`, { evet: 'Götür' })) c.hamle((s2) => m.avciAtes(s2, c.ben.id, o.id)); },
    }, avatar(c.kisi(o.id), { kucuk: true }), h('span', {}, ad(c, o.id))))),
    dugme('Kimseyi götürme', () => c.hamle((s2) => m.avciAtes(s2, c.ben.id, null)), 'hayalet genis'),
  );
}

function avciSonucu(c, s) {
  const v = s.avciVurdu;
  if (!v || v.gun !== s.gun) return null;
  return h('p', { class: 'ortali vurgu-yazi' }, `🏹 Avcı ${ad(c, v.avci)}, ${ad(c, v.hedef)} kişisini de götürdü${s.ayar.rolAcik ? ` (${m.ROLLER[m.rolu(s, v.hedef)].ad})` : ''}.`);
}

function sabahEkrani(c, s, ben) {
  return h('div', { class: 'sayfa giris-anim' },
    ust(s, `🌅 ${s.gun}. gün sabahı`, null),
    sabahDuyurusu(c, s),
    avciPaneli(c, s),
    avciSonucu(c, s),
    rolKarti(c, s, ben),
    !s.avci && gecebilirim(c, s) ? dugme('Tartışmaya başla ☀️', () => c.hamle((s2) => m.gunduzeGec(s2, c.ben.id)), 'birincil genis') : null,
    !s.avci && s.anlatici ? h('p', { class: 'ipucu ortali' }, 'Anlatıcı günü başlatacak.') : null,
  );
}

// ---------------------------------------------------------------- gündüz
function hayattakiler(c, s) {
  return h('div', { class: 'bekleme' }, s.oyuncular.map((o) => h('div', { class: 'bekleyen' + (o.canli ? '' : ' cikti') },
    avatar(c.kisi(o.id), { kucuk: true }), ad(c, o.id), !o.canli && s.ayar.rolAcik ? ` (${m.ROLLER[o.rol].ad})` : '', !o.canli ? ' ✝' : '')));
}

function gunluk(c, s) {
  if (!s.gunluk.length) return null;
  return h('div', { class: 'kutu' }, h('h3', {}, 'Olanlar'),
    s.gunluk.slice().reverse().slice(0, 8).map((x) => h('p', { class: 'vk-gunluk' }, x.m)));
}

function gunduzEkrani(c, s, ben) {
  return h('div', { class: 'sayfa' },
    ust(s, `☀️ ${s.gun}. gün: tartışma`, sureEtiketi(s.bitis)),
    h('div', { class: 'kutu ortali' },
      h('b', {}, 'Kim vampir? Konuşun, savunun, suçlayın!'),
      h('p', { class: 'ipucu' }, s.anlatici ? 'Anlatıcı oylamayı açacak.' : 'Süre bitince oylama açılır.')),
    rolKarti(c, s, ben),
    h('h2', { class: 'bolum' }, 'Masadakiler'),
    hayattakiler(c, s),
    gunluk(c, s),
    gecebilirim(c, s) ? dugme('Hemen oylamaya geç 🗳️', async () => {
      if (await onayla('Süre bitmeden oylamaya geçelim mi?', { evet: 'Geçelim' })) c.hamle((s2) => m.oylamayaGec(s2, c.ben.id));
    }, 'genis') : null,
  );
}

// ---------------------------------------------------------------- oylama
function oylamaEkrani(c, s, ben) {
  const oyum = s.oylar[c.ben.id];
  const canli = m.canlilar(s);
  const veren = canli.filter((o) => s.oylar[o.id]).length;
  return h('div', { class: 'sayfa' },
    ust(s, `🗳️ ${s.gun}. gün: oylama`, h('span', { class: 'sayac' }, `${veren}/${canli.length}`)),
    h('div', { class: 'sonuc-baslik' }, 'Kim asılsın?'),
    h('div', { class: 'secenekler' },
      canli.filter((o) => o.id !== c.ben.id).map((o) => h('button', {
        type: 'button', class: 'secenek' + (oyum === o.id ? ' secili' : ''),
        onclick: () => { c.ses.tik(); c.hamle((s2) => m.oyVer(s2, c.ben.id, o.id)); },
      }, avatar(c.kisi(o.id), { kucuk: true }), h('span', {}, ad(c, o.id)))),
      h('button', {
        type: 'button', class: 'secenek' + (oyum === 'pas' ? ' secili' : ''),
        onclick: () => { c.ses.tik(); c.hamle((s2) => m.oyVer(s2, c.ben.id, 'pas')); },
      }, h('span', { class: 'esnek' }, 'Kimse (oy kullanmıyorum)')),
    ),
    h('div', { class: 'bekleme' }, canli.map((o) => h('div', { class: 'bekleyen' + (s.oylar[o.id] ? ' tamam' : '') },
      avatar(c.kisi(o.id), { kucuk: true }), s.oylar[o.id] ? '✓' : '…'))),
    h('p', { class: 'ipucu ortali' }, 'Herkes oy verince sonuç açıklanır. Eşitlikte kimse asılmaz.'),
    !s.anlatici && kurucuMu(c) && veren < canli.length ? h('div', { class: 'alt-not' },
      h('button', {
        type: 'button', class: 'bag',
        onclick: async () => { if (await onayla('Oy vermeyenleri beklemeden sayalım mı?', { evet: 'Say' })) c.hamle((s2) => m.oylamayiBitir(s2)); },
      }, 'Beklemeden say')) : null,
  );
}

function oyDokumu(c, s) {
  const a = s.asilma;
  const hedefler = {};
  for (const [kimden, kime] of Object.entries(a.oylar)) (hedefler[kime] ||= []).push(kimden);
  return h('div', { class: 'kutu' }, h('h3', {}, 'Oylar'),
    Object.entries(hedefler).sort((x, y) => y[1].length - x[1].length).map(([kime, kimler]) => h('div', { class: 'cift' },
      h('span', { class: 'esnek' }, kime === 'pas' ? 'Kimse' : ad(c, kime)),
      h('small', { class: 'soluk' }, kimler.map((k) => ad(c, k)).join(', ')),
      h('b', {}, kimler.length))));
}

function asildiEkrani(c, s, ben) {
  const a = s.asilma;
  return h('div', { class: 'sayfa giris-anim' },
    ust(s, `⚖️ ${s.gun}. gün sonu`, null),
    a.asilan
      ? h('div', { class: 'vk-duyuru olum' }, h('div', { class: 'vk-duyuru-simge' }, '⚖️'), avatar(c.kisi(a.asilan)),
        h('b', {}, `Köy ${ad(c, a.asilan)} kişisini astı.`),
        s.ayar.rolAcik ? h('small', {}, `Rolü: ${m.ROLLER[m.rolu(s, a.asilan)].ad}`) : null)
      : h('div', { class: 'vk-duyuru' }, h('div', { class: 'vk-duyuru-simge' }, '🤷'), h('b', {}, a.berabere ? 'Oylar eşit, kimse asılmadı.' : 'Kimse asılmadı.')),
    avciPaneli(c, s),
    avciSonucu(c, s),
    oyDokumu(c, s),
    ben ? rolKarti(c, s, ben) : null,
    !s.avci && gecebilirim(c, s) ? dugme('Geceye geç 🌙', () => c.hamle((s2) => m.geceyiBaslat(s2, c.ben.id)), 'birincil genis') : null,
    !s.avci && s.anlatici ? h('p', { class: 'ipucu ortali' }, 'Anlatıcı geceyi başlatacak.') : null,
  );
}

// ---------------------------------------------------------------- ölüler / izleyiciler
function rolTablosu(c, s, { secimler = false } = {}) {
  return h('div', { class: 'kutu' }, h('h3', {}, 'Roller'),
    s.oyuncular.map((o) => h('div', { class: 'cift' + (o.canli ? '' : ' soluk') },
      avatar(c.kisi(o.id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, o.id), o.canli ? '' : ' ✝'),
      secimler && s.faz === 'gece' && o.canli ? h('small', { class: 'soluk' }, s.gece.secim[o.id] ? `→ ${ad(c, s.gece.secim[o.id])}` : 'bekleniyor') : null,
      h('b', { class: 'vk-rol-yazi vk-r-' + o.rol }, m.ROLLER[o.rol].ad))));
}

function izleyiciEkrani(c, s, not) {
  const fazYazi = { rol: 'Roller dağıtılıyor', gece: `🌙 ${s.gun}. gece`, sabah: `🌅 ${s.gun}. gün sabahı`, gunduz: `☀️ ${s.gun}. gün`, oylama: `🗳️ ${s.gun}. gün oylama`, asildi: `⚖️ ${s.gun}. gün sonu` }[s.faz];
  return h('div', { class: 'sayfa' },
    ust(s, fazYazi, s.faz === 'gunduz' ? sureEtiketi(s.bitis) : null),
    h('div', { class: 'kutu ortali' }, not
      ? h('p', {}, not)
      : [h('b', {}, '✝ Öldün.'), h('p', { class: 'ipucu' }, 'Artık konuşamazsın, sadece izle. Herkesin rolünü görüyorsun, çaktırma!')]),
    s.faz === 'sabah' ? sabahDuyurusu(c, s) : null,
    s.faz === 'asildi' && s.asilma ? oyDokumu(c, s) : null,
    s.avci ? avciPaneli(c, s) : null,
    !not ? rolTablosu(c, s, { secimler: true }) : null,
    gunluk(c, s),
  );
}

// ---------------------------------------------------------------- anlatıcı
const ANLATIM = {
  rol: 'Herkes rolüne baksın. Hazır olunca geceyi başlat.',
  gece: '“Köy uyusun… Vampirler uyansın ve kurbanını seçsin… Doktor uyansın, birini korusun… Gözcü uyansın, birine baksın…” Herkes seçim yapınca sabahı aç.',
  sabah: '“Köy uyansın!” Gece olanları anlat, sonra tartışmayı başlat.',
  gunduz: 'Köy tartışıyor. Süre dolunca ya da yeterince konuşulunca oylamayı aç.',
  oylama: 'Herkes oyunu versin. Bitince oylamayı kapat.',
  asildi: 'Sonucu anlat, sonra geceye geç.',
};

function anlaticiEkrani(c, s) {
  const canli = m.canlilar(s);
  let dugmeler = [];
  if (s.faz === 'rol') {
    dugmeler = [h('p', { class: 'ipucu ortali' }, `Rolüne bakan: ${s.gordu.length}/${s.oyuncular.length}`),
      dugme('Geceyi başlat 🌙', () => c.hamle((s2) => m.geceyiBaslat(s2, c.ben.id)), 'birincil genis')];
  } else if (s.faz === 'gece') {
    const hedef = m.vampirHedefi(s);
    dugmeler = [
      h('p', { class: 'ipucu ortali' }, `Seçim yapan: ${canli.filter((o) => s.gece.secim[o.id]).length}/${canli.length}`,
        hedef ? ` · Vampirlerin hedefi: ${ad(c, hedef)}` : ''),
      dugme('Sabahı aç 🌅', () => c.hamle((s2) => m.geceyiBitir(s2, c.ben.id)), 'birincil genis')];
  } else if (s.faz === 'sabah') {
    dugmeler = [sabahDuyurusu(c, s), avciPaneli(c, s), avciSonucu(c, s),
      !s.avci ? dugme('Tartışmayı başlat ☀️', () => c.hamle((s2) => m.gunduzeGec(s2, c.ben.id)), 'birincil genis') : null];
  } else if (s.faz === 'gunduz') {
    dugmeler = [dugme('Oylamayı aç 🗳️', () => c.hamle((s2) => m.oylamayaGec(s2, c.ben.id)), 'birincil genis')];
  } else if (s.faz === 'oylama') {
    const sayi = m.oySayilari(s);
    dugmeler = [
      h('div', { class: 'kutu' }, h('h3', {}, `Oylar (${canli.filter((o) => s.oylar[o.id]).length}/${canli.length})`),
        canli.map((o) => h('div', { class: 'cift' }, h('span', { class: 'esnek' }, ad(c, o.id)),
          h('small', { class: 'soluk' }, s.oylar[o.id] ? `→ ${s.oylar[o.id] === 'pas' ? 'kimse' : ad(c, s.oylar[o.id])}` : 'bekleniyor'),
          h('b', {}, sayi[o.id] || '')))),
      dugme('Oylamayı kapat ⚖️', () => c.hamle((s2) => m.oylamayiBitir(s2, c.ben.id)), 'birincil genis')];
  } else if (s.faz === 'asildi') {
    dugmeler = [oyDokumu(c, s), avciPaneli(c, s), avciSonucu(c, s),
      !s.avci ? dugme('Geceye geç 🌙', () => c.hamle((s2) => m.geceyiBaslat(s2, c.ben.id)), 'birincil genis') : null];
  }
  return h('div', { class: 'sayfa' },
    ust(s, `🎙️ Anlatıcısın · ${s.gun ? `${s.gun}. ${s.faz === 'gece' ? 'gece' : 'gün'}` : 'başlangıç'}`, s.faz === 'gunduz' ? sureEtiketi(s.bitis) : null),
    h('div', { class: 'vk-anlatim' }, ANLATIM[s.faz]),
    dugmeler,
    rolTablosu(c, s, { secimler: true }),
    s.faz === 'gece' && s.gece.gozcu ? h('p', { class: 'ipucu ortali' }, `Gözcü baktı: ${ad(c, s.gece.gozcu.hedef)} ${s.gece.gozcu.vampir ? 'vampir 🧛' : 'vampir değil'}`) : null,
    gunluk(c, s),
  );
}

// ---------------------------------------------------------------- bitiş
const KAZANAN_YAZI = { koy: '🌾 Köy kazandı!', vampir: '🧛 Vampirler kazandı!', deli: '🃏 Deli kazandı!' };

function bitisEkrani(c, s) {
  const ben = m.kim(s, c.ben.id);
  const kazandim = ben && m.kazandiMi(s, c.ben.id);
  const anahtar = 'vk-' + s.gun + '-' + s.kazanan;
  if (calinanSon !== anahtar) { calinanSon = anahtar; if (ben) (kazandim ? c.ses.kazandi() : c.ses.yanlis()); }
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik' + (kazandim ? ' iyi' : '') }, KAZANAN_YAZI[s.kazanan]),
    kazananlar(c, s.oyuncular.filter((o) => m.kazandiMi(s, o.id)).map((o) => o.id)),
    s.kazanan === 'deli' ? h('p', { class: 'ortali' }, `${ad(c, s.deliKazanan)} asılmak istiyordu, köy de astı 😄`) : null,
    ben ? h('p', { class: 'ortali vurgu-yazi' }, kazandim ? 'Sen de kazananlar arasındasın!' : 'Bu sefer olmadı.') : null,
    rolTablosu(c, s),
    gunluk(c, s),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
